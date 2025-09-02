import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Package, 
  Truck, 
  MapPin, 
  Calendar, 
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import { Shipment } from '@/hooks/useShipments';
import { format } from 'date-fns';

interface ShipmentTrackingCardProps {
  shipment: Shipment;
  onUpdateStatus?: (shipmentId: string) => void;
  showActions?: boolean;
}

const statusColors = {
  pending: 'bg-gray-100 text-gray-800 border-gray-200',
  dispatched: 'bg-blue-100 text-blue-800 border-blue-200',
  in_transit: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  out_for_delivery: 'bg-orange-100 text-orange-800 border-orange-200',
  delivered: 'bg-green-100 text-green-800 border-green-200',
  failed_delivery: 'bg-red-100 text-red-800 border-red-200',
  returned: 'bg-purple-100 text-purple-800 border-purple-200',
};

const statusIcons = {
  pending: Clock,
  dispatched: Package,
  in_transit: Truck,
  out_for_delivery: MapPin,
  delivered: CheckCircle2,
  failed_delivery: AlertCircle,
  returned: AlertCircle,
};

const deliveryPartnerNames = {
  dhl: 'DHL',
  glovo: 'Glovo',
  pickup_mtaani: 'Pickup Mtaani',
  self_delivery: 'Self Delivery',
};

export const ShipmentTrackingCard = ({ 
  shipment, 
  onUpdateStatus, 
  showActions = false 
}: ShipmentTrackingCardProps) => {
  const StatusIcon = statusIcons[shipment.latest_status || 'pending'];
  const latestUpdate = shipment.status_updates?.[0];

  const getTrackingUrl = () => {
    if (!shipment.tracking_number) return null;
    
    switch (shipment.delivery_partner) {
      case 'dhl':
        return `https://www.dhl.com/ke-en/home/tracking/tracking-ecommerce.html?submit=1&tracking-id=${shipment.tracking_number}`;
      case 'glovo':
        return `https://glovoapp.com/track/${shipment.tracking_number}`;
      default:
        return null;
    }
  };

  const trackingUrl = getTrackingUrl();

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Package className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{shipment.shipment_number}</CardTitle>
              <p className="text-sm text-muted-foreground">
                via {deliveryPartnerNames[shipment.delivery_partner]}
              </p>
            </div>
          </div>
          
          <Badge className={statusColors[shipment.latest_status || 'pending']}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {(shipment.latest_status || 'pending').replace('_', ' ').toUpperCase()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Order Info */}
        <div className="p-3 bg-muted rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Order #{shipment.order?.id?.slice(-8)}</p>
              <p className="text-sm text-muted-foreground">
                {shipment.order?.currency} {shipment.order?.total_amount}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Customer</p>
              <p className="text-sm font-medium">{shipment.order?.customer_email}</p>
            </div>
          </div>
        </div>

        {/* Tracking Number */}
        {shipment.tracking_number && (
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Tracking Number</p>
              <p className="font-mono text-sm font-medium">{shipment.tracking_number}</p>
            </div>
            {trackingUrl && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(trackingUrl, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-1" />
                Track
              </Button>
            )}
          </div>
        )}

        {/* Delivery Dates */}
        <div className="grid grid-cols-2 gap-4">
          {shipment.estimated_delivery_date && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Estimated Delivery</p>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">
                  {format(new Date(shipment.estimated_delivery_date), 'MMM dd, yyyy')}
                </span>
              </div>
            </div>
          )}
          
          {shipment.actual_delivery_date && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Actual Delivery</p>
              <div className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-sm">
                  {format(new Date(shipment.actual_delivery_date), 'MMM dd, yyyy')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Latest Update */}
        {latestUpdate && (
          <div className="p-3 border-l-4 border-primary bg-primary/5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium">Latest Update</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {latestUpdate.notes || `Status changed to ${latestUpdate.status.replace('_', ' ')}`}
                </p>
                {latestUpdate.location && (
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{latestUpdate.location}</span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">
                  {format(new Date(latestUpdate.updated_at), 'MMM dd, HH:mm')}
                </p>
                {latestUpdate.updated_by_profile && (
                  <p className="text-xs text-muted-foreground">
                    by {latestUpdate.updated_by_profile.full_name || latestUpdate.updated_by_profile.email}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Delivery Notes */}
        {shipment.delivery_notes && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Delivery Notes</p>
            <p className="text-sm">{shipment.delivery_notes}</p>
          </div>
        )}

        {/* Actions */}
        {showActions && onUpdateStatus && shipment.latest_status !== 'delivered' && (
          <div className="pt-2 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUpdateStatus(shipment.id)}
              className="w-full"
            >
              Update Status
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};