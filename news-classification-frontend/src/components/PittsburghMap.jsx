import React, { useState, useEffect } from 'react';
import { MapPin, Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const PittsburghMap = ({ highlightedRegions = [] }) => {
  const [selectedRegion, setSelectedRegion] = useState(null);

  // Pittsburgh regions with approximate coordinates for visualization
  const pittsburghRegions = {
    'North Side': { x: 45, y: 35, color: 'bg-blue-500' },
    'South Pittsburgh': { x: 50, y: 65, color: 'bg-green-500' },
    'East End': { x: 70, y: 45, color: 'bg-purple-500' },
    'West End': { x: 25, y: 55, color: 'bg-orange-500' },
    'Downtown': { x: 50, y: 50, color: 'bg-red-500' },
    'Allegheny County': { x: 50, y: 50, color: 'bg-gray-500' }
  };

  const isHighlighted = (region) => {
    return highlightedRegions.some(hr => 
      hr.region === region || hr.region.includes(region)
    );
  };

  const getRegionData = (regionName) => {
    return highlightedRegions.find(hr => 
      hr.region === regionName || hr.region.includes(regionName)
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="h-5 w-5" />
          <span>Pittsburgh Geographic Analysis</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Map Container */}
          <div className="relative w-full h-96 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border-2 border-muted overflow-hidden">
            {/* Rivers (simplified) */}
            <div className="absolute top-8 left-8 w-32 h-1 bg-blue-300 rounded transform rotate-45"></div>
            <div className="absolute top-16 right-12 w-24 h-1 bg-blue-300 rounded transform -rotate-12"></div>
            <div className="absolute bottom-20 left-16 w-28 h-1 bg-blue-300 rounded transform rotate-12"></div>
            
            {/* Region Markers */}
            {Object.entries(pittsburghRegions).map(([region, coords]) => {
              const highlighted = isHighlighted(region);
              const regionData = getRegionData(region);
              
              return (
                <div
                  key={region}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 ${
                    highlighted ? 'scale-125 z-10' : 'hover:scale-110'
                  }`}
                  style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                  onClick={() => setSelectedRegion(regionData || { region })}
                >
                  <div className={`w-4 h-4 rounded-full ${
                    highlighted ? coords.color : 'bg-gray-300'
                  } border-2 border-white shadow-lg`}>
                  </div>
                  <div className={`absolute top-5 left-1/2 transform -translate-x-1/2 text-xs font-medium whitespace-nowrap ${
                    highlighted ? 'text-primary font-bold' : 'text-muted-foreground'
                  }`}>
                    {region}
                  </div>
                  
                  {/* Pulse animation for highlighted regions */}
                  {highlighted && (
                    <div className={`absolute inset-0 w-4 h-4 rounded-full ${coords.color} opacity-30 animate-ping`}></div>
                  )}
                </div>
              );
            })}
            
            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
              <div className="flex items-center space-x-2 text-xs">
                <Layers className="h-3 w-3" />
                <span className="font-medium">Pittsburgh Regions</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-xs">Highlighted Region</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                  <span className="text-xs">Other Region</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Region Info Panel */}
          {selectedRegion && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{selectedRegion.region}</h4>
                <button 
                  onClick={() => setSelectedRegion(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </button>
              </div>
              
              {selectedRegion.teaser && (
                <div className="space-y-2">
                  <div>
                    <Badge variant="secondary" className="mb-1">Teaser</Badge>
                    <p className="text-sm">{selectedRegion.teaser}</p>
                  </div>
                  
                  {selectedRegion.news_title && (
                    <div>
                      <Badge variant="outline" className="mb-1">News Title</Badge>
                      <p className="text-sm font-medium">{selectedRegion.news_title}</p>
                    </div>
                  )}
                  
                  {selectedRegion.social_title && (
                    <div>
                      <Badge variant="outline" className="mb-1">Social Title</Badge>
                      <p className="text-sm font-medium">{selectedRegion.social_title}</p>
                    </div>
                  )}
                  
                  {selectedRegion.neighborhoods_in_region && selectedRegion.neighborhoods_in_region.length > 0 && (
                    <div>
                      <Badge variant="secondary" className="mb-1">Neighborhoods</Badge>
                      <p className="text-xs text-muted-foreground">
                        {selectedRegion.neighborhoods_in_region.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {/* Highlighted Regions Summary */}
          {highlightedRegions.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Identified Regions ({highlightedRegions.length})</h4>
              <div className="flex flex-wrap gap-2">
                {highlightedRegions.map((region, index) => (
                  <Badge 
                    key={index} 
                    variant="default"
                    className="cursor-pointer"
                    onClick={() => setSelectedRegion(region)}
                  >
                    {region.region}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PittsburghMap;

