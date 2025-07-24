import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, DollarSign, User, Star } from "lucide-react";
import { Service } from "@/hooks/useServices";

interface ServiceCardProps {
  service: Service;
  onBookNow?: (service: Service) => void;
  showBookButton?: boolean;
}

export const ServiceCard = ({ service, onBookNow, showBookButton = true }: ServiceCardProps) => {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        {service.image_url && (
          <div className="w-full h-32 bg-muted rounded-md mb-4 overflow-hidden">
            <img 
              src={service.image_url} 
              alt={service.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{service.name}</CardTitle>
            {service.category && (
              <Badge variant="outline" className="text-xs">
                {service.category}
              </Badge>
            )}
          </div>
          <div className="text-right">
            <div className="flex items-center text-lg font-bold">
              <DollarSign className="h-4 w-4" />
              {service.price}
            </div>
            <span className="text-xs text-muted-foreground">{service.currency}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {service.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {service.description}
          </p>
        )}
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {service.duration_minutes} min
          </div>
          <div className="flex items-center gap-1">
            <User className="h-4 w-4" />
            Professional
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-current text-yellow-400" />
            4.8
          </div>
        </div>
        
        {showBookButton && onBookNow && (
          <Button 
            className="w-full" 
            onClick={() => onBookNow(service)}
          >
            Book Now
          </Button>
        )}
      </CardContent>
    </Card>
  );
};