import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User } from "lucide-react";
import { Service } from "@/hooks/useServices";
import { ReviewSummary } from "@/components/reviews/ReviewSummary";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";
import { useNavigate } from "react-router-dom";
import { LikeButton } from "@/components/ui/LikeButton";

interface ServiceCardProps {
  service: Service;
}

export const ServiceCard = ({ service }: ServiceCardProps) => {
  const { formatPrice } = useGlobalCurrency();
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/service/${service.id}`);
  };
  return (
    <Card className="transition-shadow cursor-pointer" onClick={handleClick}>
      <CardHeader className="pb-4">
        {service.image_url && (
          <div className="w-full h-32 bg-muted rounded-md mb-4 overflow-hidden relative">
            <img 
              src={service.image_url} 
              alt={service.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute top-2 right-2">
              <LikeButton 
                itemId={service.id} 
                itemType="service" 
                size="sm"
              />
            </div>
          </div>
        )}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg" style={{ color: 'hsl(var(--title-blue))' }}>{service.name}</CardTitle>
            {service.category && (
              <Badge variant="outline" className="text-xs">
                {service.category}
              </Badge>
            )}
          </div>
          <div className="text-right">
            <div className="text-lg font-bold" style={{ color: 'hsl(var(--price-red))' }}>
              {formatPrice(service.price)}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {service.description && (
          <p className="text-sm line-clamp-2" style={{ color: 'hsl(var(--text-gray))' }}>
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
          <ReviewSummary serviceId={service.id} />
        </div>
      </CardContent>
    </Card>
  );
};