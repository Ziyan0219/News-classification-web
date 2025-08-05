#!/usr/bin/env python3
"""
optimized_classifier.py - Optimized news classifier for web application
========================================================================
• Processes uploaded news text directly (no URL crawling)
• Single LLM call to generate all content types
• Generates multiple teasers and titles per geographic region
• Optimized for token efficiency and cost reduction
• Returns structured JSON for web application consumption

Key optimizations:
- Single comprehensive LLM prompt for all content generation
- Structured response parsing to extract multiple content types
- Geographic region-based content generation
- Reduced API calls and token usage
"""
import json
import re
from typing import Dict, List, Optional, Set, Tuple
import pandas as pd
import openai
from difflib import SequenceMatcher

# Optional fuzzy matching
try:
    from rapidfuzz import fuzz
    def fuzz_ratio(a: str, b: str) -> float:
        return fuzz.token_set_ratio(a, b)
except ImportError:
    def fuzz_ratio(a: str, b: str) -> float:
        return SequenceMatcher(None, a.lower(), b.lower()).ratio() * 100

# Utilities
EMPTY = {None, "", "…", "..."}

def is_empty(v) -> bool:
    return v in EMPTY or (isinstance(v, float) and pd.isna(v))

def norm_text(v: Optional[str]) -> Optional[str]:
    if is_empty(v): return None
    s = str(v).strip()
    parts = re.split(r"([\s\-/])", s)
    parts = [p.capitalize() if p.islower() else p for p in parts]
    return re.sub(r"\s*,\s*", ", ", "".join(parts))

class OptimizedNewsClassifier:
    def __init__(self, neighborhoods_path: str, municipalities_path: str, openai_api_key: str):
        """Initialize the classifier with data files and API key"""
        self.openai_api_key = openai_api_key
        openai.api_key = openai_api_key
        
        # Load geographic data
        self.alias2off, self.neigh2reg = self._load_neighborhoods(neighborhoods_path)
        self.alias_list = self._build_alias_list()
        self.municipalities = self._load_municipalities(municipalities_path)
        self.muni_lc = {m.lower() for m in self.municipalities}
    
    def _load_neighborhoods(self, path: str) -> Tuple[Dict[str, str], Dict[str, str]]:
        """Load neighborhood data and create mappings"""
        raw = pd.read_excel(path, engine="openpyxl")
        # Use the column names from our analysis
        df = raw[['Pittsburgh Neighborhood', 'Label', 'Official_City_KML_NAME', 'Region']].rename(columns={
            'Pittsburgh Neighborhood': 'Neighborhood',
            'Official_City_KML_NAME': 'Official'
        })
        
        alias2off: Dict[str, str] = {}
        neigh2reg: Dict[str, str] = {}
        
        for _, r in df.iterrows():
            off = norm_text(r["Official"] or r["Neighborhood"])
            for col in ["Neighborhood", "Label", "Official"]:
                if not is_empty(r[col]): 
                    alias2off[norm_text(r[col])] = off
            neigh2reg[off] = norm_text(r["Region"])
        
        return alias2off, neigh2reg
    
    def _load_municipalities(self, path: str) -> Set[str]:
        """Load municipality data"""
        df = pd.read_excel(path, engine="openpyxl")
        return {norm_text(x) for x in df['Name'] if not is_empty(x)}
    
    def _build_alias_list(self) -> List[Tuple[str, str]]:
        """Build sorted alias list for efficient matching"""
        return sorted(((a.lower(), o) for a, o in self.alias2off.items()), 
                     key=lambda x: -len(x[0]))
    
    def _scan_geographic_locations(self, text: str) -> Tuple[List[str], List[str]]:
        """Scan text for neighborhood and municipality mentions"""
        txt = text.lower()
        neighborhoods = set()
        municipalities = set()
        
        # Direct string matching
        for alias, official in self.alias_list:
            if alias in txt:
                neighborhoods.add(official)
        
        for muni in self.muni_lc:
            if muni in txt:
                municipalities.add(muni)
        
        # Fuzzy matching fallback for neighborhoods
        if not neighborhoods:
            words = set(re.findall(r"[a-z']{4,}", txt))
            for alias, official in self.alias_list:
                if any(fuzz_ratio(w, alias) >= 90 for w in words):
                    neighborhoods.add(official)
                    break
        
        return list(neighborhoods), list(municipalities)
    
    def _generate_comprehensive_content(self, text: str, regions: List[str]) -> Dict:
        """Generate all content types in a single LLM call - one set per region"""
        # Limit text to reduce token usage
        excerpt = text[:1300]
        
        # If no regions identified, use default Pittsburgh area
        if not regions:
            regions = ["Pittsburgh Area"]
        
        prompt = f"""You are a local news social media editor following strict voice guidelines. Create content for this news story for EACH geographic region identified.

IDENTIFIED REGIONS: {', '.join(regions)}

STORY EXCERPT:
{excerpt}

VOICE GUIDELINES:
- Use active voice consistently
- Lead with facts, not opinions
- Include quotes when available to show personal perspectives
- Use calls-to-action: explore, examine, investigate, discover
- Ask questions that the story can answer
- Show local community impact when relevant
- No clickbait or sensationalism
- Follow AP Style
- No oxford comma
- Be curious, tenacious, constructive, empathetic, clear, concise, certain, informative and friendly

Generate content in this EXACT format for EACH region (replace [REGION] with actual region name):

REGION: [REGION_NAME]
TEASER: [Create a compelling teaser under 30 words focused on this region's angle, following all voice guidelines above, making readers want to explore the full story]
NEWS_TITLE: [Professional news headline emphasizing this region's perspective, factual and clear, following AP Style]
SOCIAL_TITLE: [Social media optimized title for this region, engaging and shareable but factual, no clickbait]

Repeat the above 4-line format for each region. Each region should have content tailored to its specific local angle and community impact. Ensure teasers are under 30 words and follow all voice guidelines strictly."""

        try:
            response = openai.chat.completions.create(
                model="gpt-4o",  # Use cost-effective gpt-4o model
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500,  # Increased for multiple regions with detailed guidelines
                temperature=0.6,
            )
            
            content = response.choices[0].message.content.strip()
            return self._parse_region_specific_response(content, regions)
            
        except Exception as e:
            print(f"LLM generation error: {e}")
            return self._generate_fallback_content_by_region(regions)
    
    def _parse_region_specific_response(self, response: str, regions: List[str]) -> Dict:
        """Parse region-specific LLM response into components"""
        result = {'regions': {}}
        
        # Split response into region blocks
        region_blocks = re.split(r'\n(?=REGION:)', response)
        
        for block in region_blocks:
            if not block.strip():
                continue
                
            # Extract region name
            region_match = re.search(r'REGION:\s*(.+?)(?=\n|$)', block, re.IGNORECASE)
            if not region_match:
                continue
                
            region_name = region_match.group(1).strip()
            
            # Extract content for this region
            teaser_match = re.search(r'TEASER:\s*(.+?)(?=\n\w+:|$)', block, re.DOTALL | re.IGNORECASE)
            news_title_match = re.search(r'NEWS_TITLE:\s*(.+?)(?=\n\w+:|$)', block, re.DOTALL | re.IGNORECASE)
            social_title_match = re.search(r'SOCIAL_TITLE:\s*(.+?)(?=\n\w+:|$)', block, re.DOTALL | re.IGNORECASE)
            
            result['regions'][region_name] = {
                'teaser': teaser_match.group(1).strip() if teaser_match else f"Breaking news in {region_name}",
                'news_title': news_title_match.group(1).strip() if news_title_match else f"{region_name} News Update",
                'social_title': social_title_match.group(1).strip() if social_title_match else f"What's happening in {region_name}"
            }
        
        # Ensure all identified regions have content
        for region in regions:
            if region not in result['regions']:
                result['regions'][region] = {
                    'teaser': f"Breaking news story impacts {region} community",
                    'news_title': f"{region} Faces New Development",
                    'social_title': f"Big changes coming to {region}"
                }
        
        return result
    
    def _generate_fallback_content_by_region(self, regions: List[str]) -> Dict:
        """Generate fallback content for each region if LLM fails"""
        result = {'regions': {}}
        
        for region in regions:
            result['regions'][region] = {
                'teaser': f"Breaking news story with impact on {region} community - explore the details",
                'news_title': f"{region} News Update",
                'social_title': f"What's happening in {region}"
            }
        
        return result
    
    def classify_news_article(self, article_text: str) -> Dict:
        """Main classification method for web application"""
        # Step 1: Geographic location detection
        neighborhoods, municipalities = self._scan_geographic_locations(article_text)
        
        # Step 2: Determine regions
        regions = []
        for neigh in neighborhoods:
            if neigh in self.neigh2reg:
                region = self.neigh2reg[neigh]
                if region and region not in regions:
                    regions.append(region)
        
        # Step 3: Determine umbrella classification
        umbrella = None
        if any(r.lower().endswith("county") for r in regions):
            umbrella = next(r for r in regions if r.lower().endswith("county"))
        elif municipalities:
            umbrella = municipalities[0]
        else:
            umbrella = "Pittsburgh, Allegheny County"
        
        # Step 4: Generate content for each region in single LLM call
        generated_content = self._generate_comprehensive_content(article_text, regions)
        
        # Step 5: Structure results with region-specific content
        results = {
            'geographic_classification': {
                'neighborhoods': neighborhoods,
                'geographic_areas': regions,
                'umbrella': umbrella,
                'municipalities': municipalities
            },
            'region_content': []
        }
        
        # Process each region's generated content
        if 'regions' in generated_content:
            for region_name, content in generated_content['regions'].items():
                region_data = {
                    'region': region_name,
                    'teaser': content['teaser'],
                    'news_title': content['news_title'],
                    'social_title': content['social_title'],
                    'neighborhoods_in_region': [n for n in neighborhoods if self.neigh2reg.get(n) == region_name],
                    'municipalities_in_region': [m for m in municipalities if region_name.lower() in m.lower()]
                }
                results['region_content'].append(region_data)
        
        # If no regions were processed, add default content
        if not results['region_content']:
            default_content = generated_content.get('regions', {}).get('Pittsburgh Area', {
                'teaser': "Breaking news story with local impact",
                'news_title': "Local News Update", 
                'social_title': "What's happening in Pittsburgh"
            })
            
            results['region_content'].append({
                'region': umbrella,
                'teaser': default_content['teaser'],
                'news_title': default_content['news_title'],
                'social_title': default_content['social_title'],
                'neighborhoods_in_region': neighborhoods,
                'municipalities_in_region': municipalities
            })
        
        return results

def process_news_article(article_text: str, neighborhoods_path: str, 
                        municipalities_path: str, openai_api_key: str) -> Dict:
    """Standalone function for web application integration"""
    classifier = OptimizedNewsClassifier(neighborhoods_path, municipalities_path, openai_api_key)
    return classifier.classify_news_article(article_text)

# Example usage for testing
if __name__ == "__main__":
    # Test with sample text
    sample_text = """
    A new development project in Lawrenceville is bringing affordable housing to the neighborhood. 
    The project, located near the Allegheny River, will include 50 units and is expected to be 
    completed by next year. Community members have expressed both support and concerns about 
    the development's impact on the area.
    """
    
    # Note: You would need to provide actual file paths and API key
    # result = process_news_article(
    #     sample_text, 
    #     "Pittsburghneighborhoods.xlsx",
    #     "AlleghenyCountyMunicipalities.xlsx",
    #     "your-openai-api-key"
    # )
    # print(json.dumps(result, indent=2))

