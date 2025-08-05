import React from 'react';
import { Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const ProcessingStatus = ({ status, progress = 0, message = '' }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader2 className="h-6 w-6 animate-spin text-blue-500" />;
      case 'success':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'error':
        return <XCircle className="h-6 w-6 text-red-500" />;
      case 'waiting':
        return <Clock className="h-6 w-6 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'border-blue-200 bg-blue-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'waiting':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'processing':
        return 'Processing Article...';
      case 'success':
        return 'Analysis Complete!';
      case 'error':
        return 'Processing Failed';
      case 'waiting':
        return 'Waiting to Process';
      default:
        return 'Ready';
    }
  };

  if (!status || status === 'idle') {
    return null;
  }

  return (
    <Card className={`border-2 ${getStatusColor()}`}>
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          {getStatusIcon()}
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{getStatusText()}</h3>
            {message && (
              <p className="text-sm text-muted-foreground mt-1">{message}</p>
            )}
            
            {status === 'processing' && (
              <div className="mt-3 space-y-2">
                <Progress value={progress} className="w-full" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Processing steps:</span>
                  <span>{progress}%</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {progress < 25 && "Analyzing geographic locations..."}
                  {progress >= 25 && progress < 50 && "Identifying regions..."}
                  {progress >= 50 && progress < 75 && "Generating content with AI..."}
                  {progress >= 75 && "Finalizing results..."}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProcessingStatus;

