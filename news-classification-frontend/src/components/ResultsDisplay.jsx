import React, { useState } from 'react';
import { Copy, Check, MapPin, Hash, Building, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const ResultsDisplay = ({ results }) => {
  const [copiedItems, setCopiedItems] = useState(new Set());

  const copyToClipboard = async (text, itemId) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItems(prev => new Set([...prev, itemId]));
      setTimeout(() => {
        setCopiedItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(itemId);
          return newSet;
        });
      }, 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const CopyButton = ({ text, itemId, size = "sm" }) => {
    const isCopied = copiedItems.has(itemId);
    
    return (
      <Button
        variant="outline"
        size={size}
        onClick={() => copyToClipboard(text, itemId)}
        className="flex items-center space-x-1"
      >
        {isCopied ? (
          <>
            <Check className="h-3 w-3" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>Copy</span>
          </>
        )}
      </Button>
    );
  };

  if (!results) {
    return null;
  }

  const { geographic_classification, region_content, metadata } = results;

  return (
    <div className="space-y-6">
      {/* Processing Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Analysis Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{metadata?.regions_found || 0}</div>
              <div className="text-sm text-muted-foreground">Regions Found</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{metadata?.neighborhoods_found || 0}</div>
              <div className="text-sm text-muted-foreground">Neighborhoods</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{metadata?.municipalities_found || 0}</div>
              <div className="text-sm text-muted-foreground">Municipalities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{Math.round((metadata?.article_length || 0) / 100) / 10}K</div>
              <div className="text-sm text-muted-foreground">Characters</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Geographic Classification */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Geographic Classification</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {geographic_classification?.neighborhoods?.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center space-x-2">
                <Hash className="h-4 w-4" />
                <span>Neighborhoods</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {geographic_classification.neighborhoods.map((neighborhood, index) => (
                  <Badge key={index} variant="secondary">
                    {neighborhood}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {geographic_classification?.geographic_areas?.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Geographic Areas</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {geographic_classification.geographic_areas.map((area, index) => (
                  <Badge key={index} variant="outline">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {geographic_classification?.municipalities?.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center space-x-2">
                <Building className="h-4 w-4" />
                <span>Municipalities</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {geographic_classification.municipalities.map((municipality, index) => (
                  <Badge key={index} variant="outline">
                    {municipality}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {geographic_classification?.umbrella && (
            <div>
              <h4 className="font-semibold mb-2">Umbrella Classification</h4>
              <Badge variant="default" className="text-sm">
                {geographic_classification.umbrella}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Region-Specific Content */}
      {region_content?.map((region, regionIndex) => (
        <Card key={regionIndex} className="border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>{region.region}</span>
              </span>
              <Badge variant="secondary">
                Region {regionIndex + 1}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Teaser */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-primary">Social Media Teaser</h4>
                <CopyButton 
                  text={region.teaser} 
                  itemId={`teaser-${regionIndex}`}
                />
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm">{region.teaser}</p>
              </div>
            </div>

            <Separator />

            {/* News Title */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-primary">News Title</h4>
                <CopyButton 
                  text={region.news_title} 
                  itemId={`news-title-${regionIndex}`}
                />
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{region.news_title}</p>
              </div>
            </div>

            <Separator />

            {/* Social Title */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-primary">Social Media Title</h4>
                <CopyButton 
                  text={region.social_title} 
                  itemId={`social-title-${regionIndex}`}
                />
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{region.social_title}</p>
              </div>
            </div>

            {/* Copy All Button */}
            <div className="pt-4 border-t">
              <CopyButton 
                text={`TEASER: ${region.teaser}\n\nNEWS TITLE: ${region.news_title}\n\nSOCIAL TITLE: ${region.social_title}`}
                itemId={`all-content-${regionIndex}`}
                size="default"
              />
            </div>

            {/* Related Neighborhoods */}
            {region.neighborhoods_in_region?.length > 0 && (
              <div className="pt-2">
                <h5 className="text-sm font-medium text-muted-foreground mb-2">
                  Related Neighborhoods:
                </h5>
                <div className="flex flex-wrap gap-1">
                  {region.neighborhoods_in_region.map((neighborhood, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {neighborhood}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ResultsDisplay;

