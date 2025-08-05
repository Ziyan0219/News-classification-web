# News Classification Web Application

A comprehensive web application for analyzing news articles and generating geographic-specific content for Pittsburgh-area media. The application identifies geographic regions mentioned in news articles and generates optimized content for both traditional news and social media platforms.

## Features

### 🗺️ Geographic Analysis
- **Intelligent Location Detection**: Automatically identifies Pittsburgh neighborhoods, municipalities, and regions
- **Interactive Map Visualization**: Visual representation of identified geographic areas
- **Comprehensive Coverage**: Supports 90+ Pittsburgh neighborhoods and 127 Allegheny County municipalities

### 📝 Content Generation
- **Optimized LLM Integration**: Single API call generates all content types to minimize costs
- **Multi-Format Output**: Creates content for each identified region:
  - Social Media Teaser (25 words)
  - Professional News Title
  - Social Media Optimized Title
- **AP Style Compliance**: Follows journalism standards and voice guidelines

### 💻 User Experience
- **Modern React Interface**: Responsive design with professional UI components
- **File Upload & Text Input**: Supports both file upload and direct text pasting
- **Real-time Processing**: Live status updates and progress tracking
- **One-Click Copy**: Easy content copying for immediate use
- **Error Handling**: Comprehensive error management and user feedback

## Technology Stack

### Backend
- **Flask**: Python web framework
- **OpenAI GPT-4**: Content generation
- **pandas**: Data processing
- **rapidfuzz**: Fuzzy text matching
- **Flask-CORS**: Cross-origin resource sharing

### Frontend
- **React**: Modern JavaScript framework
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: High-quality UI components
- **Lucide Icons**: Beautiful icon library
- **Vite**: Fast build tool

### Data Sources
- Pittsburgh Neighborhoods Database (90 neighborhoods)
- Allegheny County Municipalities (127 municipalities)
- Geographic region mappings and classifications

## Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- OpenAI API Key

### Backend Setup
```bash
cd news-classification-backend
source venv/bin/activate
pip install pandas openpyxl requests beautifulsoup4 rapidfuzz openai flask-cors
export OPENAI_API_KEY="your-api-key-here"
python src/main.py
```

### Frontend Setup
```bash
cd news-classification-frontend
pnpm install
pnpm run dev --host
```

## API Endpoints

### POST /api/classify
Analyzes news article text and returns geographic classification with generated content.

**Request:**
```json
{
  "article_text": "Your news article text here..."
}
```

**Response:**
```json
{
  "geographic_classification": {
    "neighborhoods": ["Lawrenceville"],
    "geographic_areas": ["East End"],
    "umbrella": "Pittsburgh, Allegheny County",
    "municipalities": []
  },
  "region_content": [
    {
      "region": "East End",
      "teaser": "Breaking news story with impact on East End community - explore the details",
      "news_title": "East End News Update",
      "social_title": "What's happening in East End",
      "neighborhoods_in_region": ["Lawrenceville"]
    }
  ],
  "metadata": {
    "article_length": 765,
    "processing_status": "success",
    "regions_found": 1,
    "neighborhoods_found": 1,
    "municipalities_found": 0
  }
}
```

### GET /api/regions
Returns Pittsburgh regions data for map visualization.

### GET /api/health
Health check endpoint with system status.

## Usage

1. **Upload Article**: Either upload a text file or paste article content directly
2. **Processing**: The system analyzes the text for geographic mentions
3. **Content Generation**: AI generates region-specific content in a single API call
4. **Visualization**: Interactive map highlights identified regions
5. **Export**: Copy generated content for immediate use

## Key Optimizations

### Cost-Efficient LLM Usage
- **Single API Call Strategy**: Generates all content types in one request
- **Structured Prompts**: Optimized prompts for consistent, parseable output
- **Token Optimization**: Limited input text to reduce API costs

### Performance Features
- **Fuzzy Matching**: Handles variations in geographic name mentions
- **Caching**: Efficient data loading and processing
- **Real-time Updates**: Responsive user interface with live feedback

## Project Structure

```
├── news-classification-backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── news_classifier.py
│   │   ├── optimized_classifier.py
│   │   ├── main.py
│   │   ├── Pittsburghneighborhoods.xlsx
│   │   ├── AlleghenyCountyMunicipalities.xlsx
│   │   └── Markingneighborhoodsbystory_2025.xlsx
│   └── venv/
├── news-classification-frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.jsx
│   │   │   ├── PittsburghMap.jsx
│   │   │   ├── ResultsDisplay.jsx
│   │   │   └── ProcessingStatus.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   └── App.jsx
│   └── public/
└── README.md
```

## Contributing

This project was developed as a comprehensive news classification tool for Pittsburgh-area media organizations. The system is designed to be extensible and can be adapted for other geographic regions with appropriate data modifications.

## License

This project is developed for educational and professional use in news media organizations.

---

**Repository**: https://github.com/Ziyan0219/News-classification-web
**Developed**: 2025
**Purpose**: Geographic news analysis and content generation for Pittsburgh media

