import React, { useState, useCallback } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

const FileUpload = ({ onFileContent, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        setUploadedFile(file);
        setTextInput(content);
        onFileContent(content);
      };
      reader.readAsText(file);
    } else {
      alert('Please upload a text file (.txt)');
    }
  };

  const handleTextSubmit = () => {
    if (textInput.trim()) {
      onFileContent(textInput.trim());
    }
  };

  const clearFile = () => {
    setUploadedFile(null);
    setTextInput('');
  };

  return (
    <div className="space-y-6">
      {/* File Upload Area */}
      <Card className={`border-2 border-dashed transition-colors ${
        dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
      }`}>
        <CardContent className="p-8">
          <div
            className="text-center"
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload News Article</h3>
            <p className="text-muted-foreground mb-4">
              Drag and drop a text file here, or click to browse
            </p>
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={handleFileInput}
              className="hidden"
              id="file-upload"
              disabled={isProcessing}
            />
            <Button 
              asChild 
              variant="outline" 
              disabled={isProcessing}
              className="cursor-pointer"
            >
              <label htmlFor="file-upload">
                Choose File
              </label>
            </Button>
          </div>
          
          {uploadedFile && (
            <div className="mt-4 p-3 bg-muted rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-medium">{uploadedFile.name}</span>
                <span className="text-xs text-muted-foreground">
                  ({(uploadedFile.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFile}
                disabled={isProcessing}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Text Input Area */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Or Paste Article Text</h3>
          <Textarea
            placeholder="Paste your news article text here..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="min-h-[200px] resize-none"
            disabled={isProcessing}
          />
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-muted-foreground">
              {textInput.length} characters
            </span>
            <Button 
              onClick={handleTextSubmit}
              disabled={!textInput.trim() || isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Analyze Article'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FileUpload;

