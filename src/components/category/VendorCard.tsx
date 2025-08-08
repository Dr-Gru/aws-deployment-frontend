import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

interface VendorCardProps {
  image_url: string;
  logo_url: string;
  vendor_name: string;
  subcategory: string;
  price: number;
  duration: number;
  currency?: string;
  vendor_id: string;
  description?: string;
}

export const VendorCard = ({
  image_url,
  logo_url,
  vendor_name,
  subcategory,
  price,
  duration,
  currency = 'USD',
  vendor_id,
  description
}: VendorCardProps) => {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatPrice = (amount: number, curr: string) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return formatter.format(amount);
  };

  return (
    <>
      <Card className="group relative overflow-hidden bg-card hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
        <div className="relative aspect-[4/3] overflow-hidden">
          {/* Main Service Image */}
          <img
            src={image_url}
            alt={`${vendor_name} - ${subcategory}`}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
          />
          
          {/* Loading skeleton */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-muted animate-pulse" />
          )}

          {/* Vendor Logo Badge - Overlapping bottom center */}
          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 z-30">
            <div className="w-12 h-12 rounded-full bg-background border-2 border-background shadow-lg overflow-hidden">
              <img
                src={logo_url}
                alt={`${vendor_name} logo`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>

          {/* Subcategory Badge */}
          <div className="absolute top-3 left-3">
            <Badge variant="secondary" className="bg-background/90 text-foreground shadow-sm">
              {subcategory}
            </Badge>
          </div>
        </div>

        <CardContent className="pt-8 pb-4 px-4">
          {/* Vendor Name */}
          <h3 className="font-semibold text-foreground text-lg mb-2 text-center group-hover:text-primary transition-colors">
            {vendor_name}
          </h3>

          {/* Price and Duration */}
          <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm mb-4">
            <span className="font-medium text-primary text-lg">
              {formatPrice(price, currency)}
            </span>
            <span>•</span>
            <span>{formatDuration(duration)}</span>
          </div>

          {/* Book Now Button */}
          <Button 
            onClick={() => setShowBookingModal(true)}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200"
            size="sm"
          >
            Book Now
          </Button>
        </CardContent>
      </Card>

      {/* Placeholder Booking Modal */}
      <Dialog open={showBookingModal} onOpenChange={setShowBookingModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Book Service</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center">
              <img
                src={logo_url}
                alt={vendor_name}
                className="w-16 h-16 rounded-full mx-auto mb-3 object-cover border-2 border-border"
              />
              <h3 className="font-semibold text-lg">{vendor_name}</h3>
              <p className="text-muted-foreground">{subcategory}</p>
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Service:</span>
                <span className="font-medium">{subcategory}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Duration:</span>
                <span className="font-medium">{formatDuration(duration)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Price:</span>
                <span className="font-semibold text-primary text-lg">
                  {formatPrice(price, currency)}
                </span>
              </div>
            </div>

            {description && (
              <div>
                <h4 className="font-medium mb-2">About this service:</h4>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            )}

            <div className="bg-accent/50 p-3 rounded-lg text-center">
              <p className="text-sm text-muted-foreground">
                🚧 Booking system coming soon! This is a preview mode.
              </p>
            </div>

            <Button 
              onClick={() => setShowBookingModal(false)}
              variant="outline"
              className="w-full"
            >
              Close Preview
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};