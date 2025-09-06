import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { Package, Truck, MapPin, CheckCircle, Clock, ExternalLink } from 'lucide-react';

interface Order {
  id: string;
  order_number?: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  shipping_address?: any;
  tracking_number?: string;
  carrier?: string;
  estimated_delivery?: string;
}

interface ShipmentUpdate {
  id: string;
  status: string;
  location?: string;
  notes?: string;
  updated_at: string;
}

export const OrderTrackingWidget = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [shipmentUpdates, setShipmentUpdates] = useState<ShipmentUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const fetchOrders = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .or(`user_id.eq.${user.id},client_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchShipmentUpdates = async (orderId: string) => {
    setTrackingLoading(true);
    try {
      const { data, error } = await supabase
        .from('shipment_status_updates')
        .select(`
          id,
          status,
          location,
          notes,
          updated_at,
          shipments!inner (
            order_id
          )
        `)
        .eq('shipments.order_id', orderId)
        .order('updated_at', { ascending: false });

      if (error) {
        throw error;
      }

      setShipmentUpdates(data || []);
    } catch (error) {
      console.error('Error fetching shipment updates:', error);
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'secondary';
      case 'confirmed':
      case 'processing':
        return 'default';
      case 'shipped':
      case 'in_transit':
        return 'default';
      case 'delivered':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'processing':
        return <Package className="h-4 w-4" />;
      case 'shipped':
      case 'in_transit':
        return <Truck className="h-4 w-4" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getCarrierTrackingUrl = (trackingNumber: string, carrier: string) => {
    switch (carrier?.toLowerCase()) {
      case 'pickup mtaani':
        return `https://pickupmtaani.com/track/${trackingNumber}`;
      case 'glovo':
        return `https://glovoapp.com/ke/track/${trackingNumber}`;
      case 'dhl':
        return `https://www.dhl.com/ke-en/home/tracking.html?tracking-id=${trackingNumber}`;
      case 'fedex':
        return `https://www.fedex.com/en-ke/tracking.html?trknbr=${trackingNumber}`;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Order Tracking</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Order Tracking
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No orders found</p>
            </div>
          ) : (
            orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <p className="font-medium">Order #{order.order_number || order.id.slice(0, 8)}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(order.created_at), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Badge variant={getStatusColor(order.status)} className="capitalize">
                    {order.status.replace('_', ' ')}
                  </Badge>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          fetchShipmentUpdates(order.id);
                        }}
                      >
                        Track Order
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Order Tracking Details</DialogTitle>
                        <DialogDescription>
                          Order #{selectedOrder?.order_number || selectedOrder?.id.slice(0, 8)} - {selectedOrder && format(new Date(selectedOrder.created_at), 'MMM dd, yyyy')}
                        </DialogDescription>
                      </DialogHeader>
                      
                      {selectedOrder && (
                        <div className="space-y-6">
                          {/* Order Info */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium">Status</p>
                              <Badge variant={getStatusColor(selectedOrder.status)} className="capitalize">
                                {selectedOrder.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Total Amount</p>
                              <p className="font-semibold">
                                {new Intl.NumberFormat('en-US', {
                                  style: 'currency',
                                  currency: selectedOrder.currency || 'KES',
                                }).format(selectedOrder.total_amount)}
                              </p>
                            </div>
                          </div>

                          {/* Tracking Info */}
                          {(selectedOrder.tracking_number || selectedOrder.carrier) && (
                            <div className="space-y-2">
                              <p className="text-sm font-medium">Shipping Information</p>
                              <div className="flex items-center gap-4">
                                {selectedOrder.tracking_number && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Tracking Number</p>
                                    <p className="font-mono text-sm">{selectedOrder.tracking_number}</p>
                                  </div>
                                )}
                                {selectedOrder.carrier && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Carrier</p>
                                    <p className="text-sm">{selectedOrder.carrier}</p>
                                  </div>
                                )}
                                {selectedOrder.tracking_number && selectedOrder.carrier && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      const url = getCarrierTrackingUrl(selectedOrder.tracking_number!, selectedOrder.carrier!);
                                      if (url) {
                                        window.open(url, '_blank');
                                      }
                                    }}
                                    disabled={!getCarrierTrackingUrl(selectedOrder.tracking_number, selectedOrder.carrier)}
                                  >
                                    <ExternalLink className="h-3 w-3 mr-1" />
                                    Track on {selectedOrder.carrier}
                                  </Button>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Timeline */}
                          <div className="space-y-2">
                            <p className="text-sm font-medium">Shipment Timeline</p>
                            {trackingLoading ? (
                              <div className="space-y-2">
                                {[...Array(3)].map((_, i) => (
                                  <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                                ))}
                              </div>
                            ) : shipmentUpdates.length === 0 ? (
                              <p className="text-sm text-muted-foreground">No tracking updates available</p>
                            ) : (
                              <div className="space-y-3">
                                {shipmentUpdates.map((update, index) => (
                                  <div key={update.id} className="flex items-start gap-3">
                                    <div className={`w-3 h-3 rounded-full mt-1 ${
                                      index === 0 ? 'bg-primary' : 'bg-muted'
                                    }`} />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusColor(update.status)} className="capitalize text-xs">
                          {update.status.replace('_', ' ')}
                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                          {format(new Date(update.updated_at), 'MMM dd, yyyy HH:mm')}
                                        </span>
                                      </div>
                                      {update.location && (
                                        <div className="flex items-center gap-1 mt-1">
                                          <MapPin className="h-3 w-3 text-muted-foreground" />
                                          <span className="text-xs text-muted-foreground">{update.location}</span>
                                        </div>
                                      )}
                                      {update.notes && (
                                        <p className="text-sm text-muted-foreground mt-1">{update.notes}</p>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Estimated Delivery */}
                          {selectedOrder.estimated_delivery && (
                            <div className="p-3 bg-muted rounded-lg">
                              <p className="text-sm font-medium">Estimated Delivery</p>
                              <p className="text-sm">{format(new Date(selectedOrder.estimated_delivery), 'EEEE, MMM dd, yyyy')}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};