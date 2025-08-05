import React, { useState, useEffect } from 'react';
import { Newspaper, MapPin, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import FileUpload from './components/FileUpload';
import ProcessingStatus from './components/ProcessingStatus';
import PittsburghMap from './components/PittsburghMap';
import ResultsDisplay from './components/ResultsDisplay';
import { api, simulateProgress } from './utils/api';
import './App.css';

function App() {
  const [processingStatus, setProcessingStatus] = useState('idle');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingMessage, setProcessingMessage] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [backendHealth, setBackendHealth] = useState(null);

  // Check backend health on component mount
  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const health = await api.healthCheck();
      setBackendHealth(health);
    } catch (error) {
      console.error('Backend health check failed:', error);
      setBackendHealth({ status: 'unhealthy', error: error.message });
    }
  };

  const handleFileContent = async (content) => {
    setError(null);
    setResults(null);
    setProcessingStatus('processing');
    setProcessingProgress(0);
    setProcessingMessage('Starting analysis...');

    try {
      // Simulate progress while processing
      const progressPromise = simulateProgress(setProcessingProgress, 4000);
      
      // Start the actual API call
      const classificationPromise = api.classifyArticle(content);
      
      // Wait for both to complete
      const [, classificationResult] = await Promise.all([
        progressPromise,
        classificationPromise
      ]);

      setProcessingProgress(100);
      setProcessingStatus('success');
      setProcessingMessage('Analysis completed successfully!');
      setResults(classificationResult);

      // Clear success status after a delay
      setTimeout(() => {
        setProcessingStatus('idle');
      }, 2000);

    } catch (error) {
      setProcessingStatus('error');
      setProcessingMessage(error.message);
      setError(error.message);
      
      // Clear error status after a delay
      setTimeout(() => {
        setProcessingStatus('idle');
      }, 5000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="p-3 bg-primary rounded-full">
              <Newspaper className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              News Classification Tool
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Analyze news articles for Pittsburgh geographic regions and generate optimized content for social media and news platforms
          </p>
        </div>

        {/* Backend Health Status */}
        {backendHealth && backendHealth.status !== 'healthy' && (
          <Alert className="mb-6 border-yellow-200 bg-yellow-50">
            <AlertDescription>
              ⚠️ Backend service is not fully operational. Some features may not work properly.
              {backendHealth.error && ` Error: ${backendHealth.error}`}
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input and Processing */}
          <div className="space-y-6">
            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5" />
                  <span>Upload News Article</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <FileUpload 
                  onFileContent={handleFileContent}
                  isProcessing={processingStatus === 'processing'}
                />
              </CardContent>
            </Card>

            {/* Processing Status */}
            <ProcessingStatus 
              status={processingStatus}
              progress={processingProgress}
              message={processingMessage}
            />

            {/* Error Display */}
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {error}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Right Column - Map */}
          <div>
            <PittsburghMap 
              highlightedRegions={results?.region_content || []}
            />
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="mt-8">
            <div className="flex items-center space-x-2 mb-6">
              <MapPin className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Analysis Results</h2>
            </div>
            <ResultsDisplay results={results} />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-muted-foreground">
          <p>Pittsburgh News Classification Tool - Geographic Analysis & Content Generation</p>
          {backendHealth && backendHealth.status === 'healthy' && (
            <p className="mt-1">
              ✅ Backend: {backendHealth.data_loaded?.neighborhoods || 0} neighborhoods, 
              {backendHealth.data_loaded?.municipalities || 0} municipalities loaded
            </p>
          )}
        </footer>
      </div>
    </div>
  );
}

export default App;
