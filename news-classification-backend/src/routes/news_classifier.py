#!/usr/bin/env python3
"""
News Classification API Routes
"""
import os
import json
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from optimized_classifier import OptimizedNewsClassifier

# Create blueprint
news_bp = Blueprint('news', __name__, url_prefix='/api')

# Initialize classifier (will be done in app startup)
classifier = None

def init_classifier():
    """Initialize the classifier with data files"""
    global classifier
    try:
        # Get paths to data files
        current_dir = os.path.dirname(os.path.abspath(__file__))
        src_dir = os.path.dirname(current_dir)
        
        neighborhoods_path = os.path.join(src_dir, 'Pittsburghneighborhoods.xlsx')
        municipalities_path = os.path.join(src_dir, 'AlleghenyCountyMunicipalities.xlsx')
        
        # Get OpenAI API key from environment
        openai_api_key = os.environ.get('OPENAI_API_KEY')
        if not openai_api_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")
        
        classifier = OptimizedNewsClassifier(
            neighborhoods_path=neighborhoods_path,
            municipalities_path=municipalities_path,
            openai_api_key=openai_api_key
        )
        print("✅ News classifier initialized successfully")
        
    except Exception as e:
        print(f"❌ Failed to initialize classifier: {e}")
        classifier = None

@news_bp.route('/classify', methods=['POST'])
def classify_news():
    """
    Classify uploaded news article
    Expects: JSON with 'article_text' field or file upload
    Returns: Classification results with region-specific content
    """
    try:
        if not classifier:
            return jsonify({
                'error': 'Classifier not initialized. Please check server configuration.'
            }), 500
        
        article_text = None
        
        # Handle JSON input
        if request.is_json:
            data = request.get_json()
            article_text = data.get('article_text', '').strip()
        
        # Handle file upload
        elif 'file' in request.files:
            file = request.files['file']
            if file and file.filename:
                # Read file content
                try:
                    article_text = file.read().decode('utf-8').strip()
                except UnicodeDecodeError:
                    return jsonify({'error': 'File must be UTF-8 encoded text'}), 400
        
        # Handle form data
        elif request.form.get('article_text'):
            article_text = request.form.get('article_text').strip()
        
        if not article_text:
            return jsonify({
                'error': 'No article text provided. Send JSON with article_text field or upload a text file.'
            }), 400
        
        # Validate article length
        if len(article_text) < 50:
            return jsonify({
                'error': 'Article text too short. Please provide at least 50 characters.'
            }), 400
        
        # Classify the article
        results = classifier.classify_news_article(article_text)
        
        # Add metadata
        results['metadata'] = {
            'article_length': len(article_text),
            'processing_status': 'success',
            'regions_found': len(results.get('region_content', [])),
            'neighborhoods_found': len(results.get('geographic_classification', {}).get('neighborhoods', [])),
            'municipalities_found': len(results.get('geographic_classification', {}).get('municipalities', []))
        }
        
        return jsonify(results), 200
        
    except Exception as e:
        print(f"Classification error: {e}")
        return jsonify({
            'error': f'Classification failed: {str(e)}',
            'processing_status': 'error'
        }), 500

@news_bp.route('/regions', methods=['GET'])
def get_regions():
    """
    Get Pittsburgh regions data for map visualization
    Returns: List of regions with their neighborhoods
    """
    try:
        if not classifier:
            return jsonify({'error': 'Classifier not initialized'}), 500
        
        # Build regions data from classifier
        regions_data = {}
        
        for neighborhood, region in classifier.neigh2reg.items():
            if region not in regions_data:
                regions_data[region] = {
                    'region_name': region,
                    'neighborhoods': [],
                    'neighborhood_count': 0
                }
            regions_data[region]['neighborhoods'].append(neighborhood)
            regions_data[region]['neighborhood_count'] += 1
        
        return jsonify({
            'regions': list(regions_data.values()),
            'total_regions': len(regions_data),
            'total_neighborhoods': len(classifier.neigh2reg)
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to get regions: {str(e)}'}), 500

@news_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    status = {
        'status': 'healthy',
        'classifier_initialized': classifier is not None,
        'openai_configured': bool(os.environ.get('OPENAI_API_KEY'))
    }
    
    if classifier:
        status['data_loaded'] = {
            'neighborhoods': len(classifier.neigh2reg),
            'municipalities': len(classifier.municipalities)
        }
    
    return jsonify(status), 200

# Initialize classifier when module is imported
init_classifier()

