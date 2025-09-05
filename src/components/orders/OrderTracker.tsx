import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Package, 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Search,
  ExternalLink,
  Phone,
  MessageSquare,
  RefreshCw
} from 'lucide-react';
import { useOrders } from '@/hooks/useOrders';
import { useShipments } from '@/hooks/useShipments';
import { formatPrice } from '@/utils/formatPrice';
import { format } from 'date-fns';

interface OrderTrackerProps {
  orderId?: string;
  embedded?: boolean;
}

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Order Received' },
  confirmed: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle, label: 'Confirmed' },
  processing: { color: 'bg-orange-100 text-orange-800', icon: Package, label: 'Processing' },
  dispatched: { color: 'bg-purple-100 text-purple-800', icon: Truck, label: 'Dispatched' },
  in_transit: { color: 'bg-indigo-100 text-indigo-800', icon: MapPin, label: 'In Transit' },
  delivered: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Delivered' },
  cancelled: { color: 'bg-red-100 text-red-800', icon: AlertCircle, label: 'Cancelled' },
};

const partnerIntegrations = {
  'pickup-mtaani': {
    name: 'Pickup Mtaani',
    trackingUrl: (trackingNumber: string) => `https://pickupmtaani.com/track/${trackingNumber}`,
    phone: '+254700123456',
    status: 'active'
  },
  'glovo': {
    name: 'Glovo',
    trackingUrl: (trackingNumber: string) => `https://glovoapp.com/ke/en/track/${trackingNumber}`,
    phone: '+254711223344',
    status: 'active'
  },
  'bolt-food': {
    name: 'Bolt Food',
    trackingUrl: (trackingNumber: string) => `https://food.bolt.eu/track/${trackingNumber}`,
    phone: '+254722556677',
    status: 'active'
  }
};

export const OrderTracker = ({ orderId, embedded = false }: OrderTrackerProps) => {
  const [trackingNumber, setTrackingNumber] = useState(orderId || '');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [shipmentDetails, setShipmentDetails] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  
  const { orders, fetchOrders } = useOrders();
  const { shipments, fetchShipments } = useShipments();

  const searchOrder = async () => {
    if (!trackingNumber.trim()) return;
    
    setIsSearching(true);
    try {
      await fetchOrders();
      await fetchShipments();
      
      const order = orders.find(o => o.id === trackingNumber);
      if (order) {
        setSelectedOrder(order);
        
        // Find associated shipment
        const shipment = shipments.find(s => s.order_id === order.id);
        if (shipment) {
          setShipmentDetails(shipment);
        }
      }
    } catch (error) {
      console.error('Error searching for order:', error);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      searchOrder();
    }
  }, [orderId]);

  const getStatusStep = (status: string) => {
    const steps = ['pending', 'confirmed', 'processing', 'dispatched', 'in_transit', 'delivered'];
    return steps.indexOf(status) + 1;
  };

  const getPartnerIntegration = (partnerType?: string) => {
    if (!partnerType) return null;
    return partnerIntegrations[partnerType as keyof typeof partnerIntegrations];
  };

  const OrderTimeline = ({ order }: { order: any }) => {
    const currentStep = getStatusStep(order.status);
    const steps = [
      { id: 1, name: 'Order Placed', status: 'pending', time: order.created_at },
      { id: 2, name: 'Confirmed', status: 'confirmed', time: order.updated_at },
      { id: 3, name: 'Processing', status: 'processing', time: order.updated_at },
      { id: 4, name: 'Dispatched', status: 'dispatched', time: shipmentDetails?.created_at },
      { id: 5, name: 'In Transit', status: 'in_transit', time: shipmentDetails?.updated_at },
      { id: 6, name: 'Delivered', status: 'delivered', time: shipmentDetails?.updated_at },
    ];

    return (
      <div className="space-y-4">
        {steps.map((step, index) => {
          const isCompleted = step.id <= currentStep;
          const isCurrent = step.id === currentStep;
          const StatusIcon = statusConfig[step.status as keyof typeof statusConfig]?.icon || Clock;
          
          return (
            <div key={step.id} className="flex items-start gap-4">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                isCompleted ? 'bg-green-100 text-green-800' : 
                isCurrent ? 'bg-blue-100 text-blue-800' : 
                'bg-gray-100 text-gray-400'
              }`}>
                <StatusIcon className="h-5 w-5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className={`font-medium ${isCompleted || isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step.name}
                  </p>
                  {step.time && isCompleted && (
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(step.time), 'MMM dd, HH:mm')}
                    </p>
                  )}
                </div>
                
                {isCurrent && (
                  <p className="text-sm text-blue-600 mt-1">
                    Current status - Your order is being {step.name.toLowerCase()}
                  </p>
                )}
              </div>
              
              {index < steps.length - 1 && (
                <div className={`absolute left-5 mt-10 w-px h-8 ${
                  isCompleted ? 'bg-green-200' : 'bg-gray-200'
                }`} style={{ marginLeft: '-1px' }} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const ShipmentInfo = ({ shipment }: { shipment: any }) => {
    const partner = getPartnerIntegration(shipment.delivery_partner);
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Shipment Details</h4>
          {shipment.tracking_number && (
            <Badge variant="outline" className="font-mono">
              {shipment.tracking_number}
            </Badge>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Delivery Partner</Label>
            <div className="flex items-center gap-2">
              <p className="font-medium">{partner?.name || 'Internal Delivery'}</p>
              {partner?.status === 'active' && (
                <Badge variant="secondary" className="text-xs">Verified</Badge>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium">Estimated Delivery</Label>
            <p>{shipment.estimated_delivery ? 
              format(new Date(shipment.estimated_delivery), 'PPP') : 
              'TBD'
            }</p>
          </div>
          
          {shipment.current_location && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Current Location</Label>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <p>{shipment.current_location}</p>
              </div>
            </div>
          )}
          
          {partner && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Partner Contact</Label>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm">{partner.phone}</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Partner Integration Actions */}
        {partner && shipment.external_tracking_id && (
          <div className="pt-4 border-t">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild>
                <a 
                  href={partner.trackingUrl(shipment.external_tracking_id)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Track on {partner.name}
                </a>
              </Button>
              
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4 mr-2" />
                Call Partner
              </Button>
              
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Live Chat
              </Button>
            </div>
          </div>
        )}
        
        {/* Delivery Updates */}
        {shipment.status_updates && shipment.status_updates.length > 0 && (
          <div className="pt-4 border-t">
            <h5 className="font-medium mb-3">Recent Updates</h5>
            <div className="space-y-2">
              {shipment.status_updates.slice(0, 3).map((update: any, index: number) => (
                <div key={index} className="flex items-start gap-3 p-2 bg-muted/50 rounded">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{update.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(update.timestamp), 'MMM dd, HH:mm')} 
                      {update.location && ` • ${update.location}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (embedded && selectedOrder) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <OrderTimeline order={selectedOrder} />
          {shipmentDetails && (
            <>
              <Separator className="my-6" />
              <ShipmentInfo shipment={shipmentDetails} />
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle>Track Your Order</CardTitle>
          <CardDescription>
            Enter your order number or tracking ID to get real-time updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="tracking" className="sr-only">Order Number</Label>
              <Input
                id="tracking"
                placeholder="Enter order number or tracking ID"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchOrder()}
              />
            </div>
            <Button onClick={searchOrder} disabled={isSearching}>
              {isSearching ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Track Order
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {selectedOrder && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Details */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Order #{selectedOrder.order_number}</CardTitle>
                <Badge className={statusConfig[selectedOrder.status as keyof typeof statusConfig]?.color}>
                  {statusConfig[selectedOrder.status as keyof typeof statusConfig]?.label}
                </Badge>
              </div>
              <CardDescription>
                Placed on {format(new Date(selectedOrder.created_at), 'PPP')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="timeline" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="timeline">Order Timeline</TabsTrigger>
                  <TabsTrigger value="items">Order Items</TabsTrigger>
                </TabsList>
                
                <TabsContent value="timeline" className="mt-6">
                  <OrderTimeline order={selectedOrder} />
                </TabsContent>
                
                <TabsContent value="items" className="mt-6">
                  <div className="space-y-4">
                    {selectedOrder.items?.map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between p-4 border rounded">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{item.title || item.product?.name}</p>
                            <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <p className="font-medium">{formatPrice(item.total_price)}</p>
                      </div>
                    ))}
                    
                    <Separator />
                    
                    <div className="flex justify-between items-center font-semibold text-lg">
                      <span>Total</span>
                      <span>{formatPrice(selectedOrder.total_amount)}</span>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Shipment & Contact */}
          <div className="space-y-6">
            {shipmentDetails && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Shipment Info
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ShipmentInfo shipment={shipmentDetails} />
                </CardContent>
              </Card>
            )}

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{selectedOrder.shipping_address?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.shipping_address?.street}<br />
                    {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.postal_code}<br />
                    {selectedOrder.shipping_address?.country}
                  </p>
                  {selectedOrder.shipping_address?.phone && (
                    <div className="flex items-center gap-2 pt-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm">{selectedOrder.shipping_address.phone}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Support */}
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Contact Support
                </Button>
                <Button variant="outline" className="w-full">
                  <Phone className="h-4 w-4 mr-2" />
                  Call Customer Service
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* No Results */}
      {trackingNumber && !selectedOrder && !isSearching && (
        <Card>
          <CardContent className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Order Not Found</h3>
            <p className="text-muted-foreground mb-4">
              We couldn't find an order with the tracking number "{trackingNumber}". 
              Please check the number and try again.
            </p>
            <Button variant="outline" onClick={() => setTrackingNumber('')}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};