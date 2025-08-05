# Deployment Guide

## Local Development

### Backend (Flask)
```bash
cd news-classification-backend
source venv/bin/activate
export OPENAI_API_KEY="your-api-key"
python src/main.py
# Server runs on http://localhost:5000
```

### Frontend (React)
```bash
cd news-classification-frontend
pnpm run dev --host
# Development server runs on http://localhost:5173
```

## Production Deployment Options

### Option 1: Using Manus Service Tools

#### Deploy Backend
```bash
# From project root
cd news-classification-backend
# Ensure OPENAI_API_KEY is set in environment
service_deploy_backend --framework flask --project_dir /path/to/news-classification-backend
```

#### Deploy Frontend
```bash
# Build frontend first
cd news-classification-frontend
pnpm run build

# Deploy built frontend
service_deploy_frontend --framework react --project_dir /path/to/news-classification-frontend
```

### Option 2: Manual Production Setup

#### Backend Production Setup
1. **Install Production Dependencies**
```bash
pip install gunicorn
```

2. **Create Production Configuration**
```python
# wsgi.py
from src.main import create_app
application = create_app()

if __name__ == "__main__":
    application.run()
```

3. **Run with Gunicorn**
```bash
gunicorn --bind 0.0.0.0:5000 --workers 4 wsgi:application
```

#### Frontend Production Build
```bash
cd news-classification-frontend
pnpm run build
# Serve the dist/ directory with a web server
```

## Environment Variables

### Required
- `OPENAI_API_KEY`: Your OpenAI API key for content generation

### Optional
- `FLASK_ENV`: Set to 'production' for production deployment
- `PORT`: Custom port for backend service (default: 5000)

## Configuration Notes

### CORS Configuration
The backend is configured to accept requests from any origin (`origins="*"`). For production, consider restricting this to your frontend domain:

```python
CORS(app, origins=["https://your-frontend-domain.com"])
```

### API Rate Limiting
Consider implementing rate limiting for the `/api/classify` endpoint in production to manage OpenAI API costs.

### Data Files
Ensure the following data files are present in the backend `src/` directory:
- `Pittsburghneighborhoods.xlsx`
- `AlleghenyCountyMunicipalities.xlsx`
- `Markingneighborhoodsbystory_2025.xlsx`

## Health Checks

The application provides health check endpoints:
- Backend: `GET /api/health`
- Frontend: Application loads successfully

## Monitoring

### Key Metrics to Monitor
- API response times
- OpenAI API usage and costs
- Error rates
- Geographic classification accuracy

### Logging
The application logs important events:
- Classification requests
- LLM API calls
- Geographic matches found
- Processing errors

## Troubleshooting

### Common Issues

1. **OpenAI API Key Not Set**
   - Ensure `OPENAI_API_KEY` environment variable is properly set
   - Check API key validity and quota

2. **Data Files Missing**
   - Verify Excel files are in the correct location
   - Check file permissions

3. **CORS Errors**
   - Ensure backend CORS is properly configured
   - Check frontend API base URL configuration

4. **Geographic Classification Issues**
   - Verify data file integrity
   - Check fuzzy matching thresholds

### Performance Optimization

1. **Reduce LLM Costs**
   - Implement request caching
   - Optimize prompt length
   - Consider using GPT-3.5 for less critical content

2. **Improve Response Times**
   - Cache geographic data in memory
   - Implement request queuing for high traffic
   - Use CDN for frontend assets

## Security Considerations

1. **API Key Protection**
   - Never expose OpenAI API key in frontend code
   - Use environment variables or secure key management

2. **Input Validation**
   - Validate article text length and content
   - Sanitize user inputs

3. **Rate Limiting**
   - Implement per-IP rate limiting
   - Monitor for abuse patterns

## Backup and Recovery

1. **Data Backup**
   - Regularly backup Excel data files
   - Version control all configuration files

2. **Service Recovery**
   - Document service restart procedures
   - Maintain deployment rollback capabilities

