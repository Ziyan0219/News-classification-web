# News Classification Web Application Architecture

## Application Overview
A web-based news classification tool that processes uploaded news articles and generates:
- Geographic location tags (Neighborhoods, Geographic Areas, Umbrella regions)
- Social abstracts (teasers)
- News titles and social media titles
- Interactive Pittsburgh map visualization with highlighted regions

## Frontend Architecture (React)
```
src/
├── components/
│   ├── FileUpload.jsx          # News article upload component
│   ├── ProcessingStatus.jsx    # Real-time processing status
│   ├── PittsburghMap.jsx       # Interactive map with region highlighting
│   ├── ResultsDisplay.jsx      # Generated content display with copy buttons
│   └── RegionCard.jsx          # Individual region result card
├── utils/
│   ├── api.js                  # Backend API calls
│   └── mapUtils.js             # Map data and utilities
├── data/
│   ├── pittsburghRegions.json  # Pittsburgh neighborhoods and regions data
│   └── mapCoordinates.json     # Geographic coordinates for map visualization
└── App.jsx                     # Main application component
```

## Backend Architecture (Flask)
```
backend/
├── app.py                      # Main Flask application
├── classifier/
│   ├── news_processor.py       # Modified classification algorithm
│   ├── llm_generator.py        # Optimized LLM content generation
│   └── geo_matcher.py          # Geographic location matching
├── data/
│   ├── neighborhoods.xlsx      # Pittsburgh neighborhoods data
│   ├── municipalities.xlsx     # Allegheny County municipalities
│   └── regions_mapping.json    # Processed geographic mappings
└── utils/
    ├── text_processor.py       # Text processing utilities
    └── response_formatter.py   # API response formatting
```

## Optimized LLM Integration
### Single API Call Strategy
Instead of multiple separate calls, use one comprehensive prompt that generates all content in a structured format:

```
PROMPT FORMAT:
Generate content for this news article in the following exact format:

SOCIAL_ABSTRACT: [25-word social media teaser]
NEWS_TITLE: [Professional news headline]
SOCIAL_TITLE: [Social media friendly title]
GEOGRAPHIC_TAGS: [Comma-separated location tags]

Article text: [article content]
```

### Response Parsing
Parse the structured response to extract:
- Social Abstract (teaser)
- News Title (professional)
- Social Title (social media optimized)
- Geographic Tags (for validation)

## Map Visualization Features
- Interactive Pittsburgh map showing neighborhoods and regions
- Dynamic highlighting of matched geographic areas
- Color-coded regions based on article relevance
- Hover tooltips with region information
- Zoom and pan functionality

## User Interface Flow
1. **Upload**: User uploads news article text file
2. **Processing**: Real-time status updates during classification
3. **Visualization**: Map highlights relevant regions
4. **Results**: Display generated content organized by region
5. **Export**: Copy-paste functionality for each generated item

## Data Processing Pipeline
1. **Text Input**: Process uploaded news article
2. **Geographic Matching**: Identify relevant neighborhoods/regions
3. **Content Generation**: Single LLM call for all content types
4. **Result Formatting**: Structure output by geographic region
5. **Map Rendering**: Highlight identified regions on Pittsburgh map

## API Endpoints
- `POST /api/classify` - Process news article and return results
- `GET /api/regions` - Get Pittsburgh regions data for map
- `GET /api/health` - Health check endpoint

## Technology Stack
- **Frontend**: React, Tailwind CSS, Leaflet.js (for maps)
- **Backend**: Flask, pandas, OpenAI API
- **Data**: Excel files, JSON for processed mappings
- **Deployment**: Local development with optional cloud deployment

