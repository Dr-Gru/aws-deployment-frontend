import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { 
  Package, 
  Clock, 
  CheckCircle, 
  Truck, 
  AlertTriangle, 
  MessageSquare, 
  Star,
  MapPin,
  Calendar
} from 'lucide-react';
import { useEnhancedOrders } from '@/hooks/useEnhancedOrders';
import { useAppointments } from '@/hooks/useAppointments';
import type { Database } from '@/integrations/supabase/types';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface OrderStatusUpdate {
  order_id: string;
  status: string;
  notes?: string;
}

type Order = Database['public']['Tables']['orders']['Row'];
type Appointment = Database['public']['Tables']['appointments']['Row'];

export const OrderTrackingSystem = () => {
  const { orders, updateOrderStatus, loading: ordersLoading } = useEnhancedOrders();
  const { appointments, updateAppointmentStatus, loading: appointmentsLoading } = useAppointments();
  const { formatPrice } = useGlobalCurrency();
  const { user, userProfile } = useAuth();
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [statusNotes, setStatusNotes] = useState('');

  // Real-time subscriptions for orders and appointments
  useEffect(() => {
    if (!user) return;

    const ordersChannel = supabase
      .channel('orders-updates')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'orders',
          filter: `user_id=eq.${user.id}`
        }, 
        (payload) => {
          console.log('Order update:', payload);
          // Refresh orders data
          window.location.reload(); // Simple refresh for now
        }
      )
      .subscribe();

    const appointmentsChannel = supabase
      .channel('appointments-updates')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'appointments',
          filter: `client_id=eq.${user.id}`
        }, 
        (payload) => {
          console.log('Appointment update:', payload);
          // Refresh appointments data
          window.location.reload(); // Simple refresh for now
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(appointmentsChannel);
    };
  }, [user]);

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-orange-100 text-orange-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-gray-100 text-gray-800';
      case 'disputed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAppointmentStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-orange-100 text-orange-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'client_confirmed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'no_show': return 'bg-gray-100 text-gray-800';
      case 'disputed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOrderProgress = (status: string) => {
    switch (status) {
      case 'pending': return 10;
      case 'paid': return 25;
      case 'processing': return 50;
      case 'shipped': return 75;
      case 'delivered': return 90;
      case 'completed': return 100;
      case 'cancelled':
      case 'refunded':
      case 'disputed': return 0;
      default: return 0;
    }
  };

  const getAppointmentProgress = (status: string) => {
    switch (status) {
      case 'pending': return 20;
      case 'confirmed': return 40;
      case 'in_progress': return 70;
      case 'completed': return 90;
      case 'client_confirmed': return 100;
      case 'cancelled':
      case 'no_show':
      case 'disputed': return 0;
      default: return 0;
    }
  };

  const handleOrderStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus as any);
      setSelectedOrder(null);
      setStatusNotes('');
      toast.success('Order status updated successfully');
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const handleAppointmentStatusUpdate = async (appointmentId: string, newStatus: string) => {
    try {
      await updateAppointmentStatus(appointmentId, newStatus as any);
      setSelectedAppointment(null);
      setStatusNotes('');
      toast.success('Appointment status updated successfully');
    } catch (error) {
      console.error('Error updating appointment status:', error);
      toast.error('Failed to update appointment status');
    }
  };

  const confirmCompletion = async (type: 'order' | 'appointment', id: string) => {
    try {
      const table = type === 'order' ? 'orders' : 'appointments';
      const { error } = await supabase
        .from(table)
        .update({ 
          completion_confirmed_at: new Date().toISOString(),
          status_enhanced: type === 'order' ? 'completed' : 'client_confirmed'
        })
        .eq('id', id);

      if (error) throw error;
      
      toast.success(`${type === 'order' ? 'Order' : 'Service'} completion confirmed! Funds will be released.`);
      
      // Refresh the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error('Error confirming completion:', error);
      toast.error('Failed to confirm completion');
    }
  };

  const canUpdateStatus = (item: Order | Appointment, type: 'order' | 'appointment') => {
    if (type === 'order') {
      return userProfile?.role === 'retailer' && (item as Order).retailer_id === user?.id;
    } else {
      return userProfile?.role === 'vendor' && (item as Appointment).vendor_id === user?.id;
    }
  };

  const canConfirmCompletion = (item: Order | Appointment, type: 'order' | 'appointment') => {
    if (type === 'order') {
      const order = item as Order;
      return (order.user_id === user?.id || order.client_id === user?.id) && 
             ['delivered'].includes(order.status_enhanced || order.status);
    } else {
      const appointment = item as Appointment;
      return appointment.client_id === user?.id && 
             ['completed'].includes(appointment.status_enhanced || appointment.status);
    }
  };

  const loading = ordersLoading || appointmentsLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Order & Service Tracking</h2>
          <p className="text-muted-foreground">
            Track your orders and service bookings in real-time
          </p>
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Product Orders</TabsTrigger>
          <TabsTrigger value="services">Service Bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Orders</CardTitle>
              <CardDescription>
                Track your product purchases and deliveries
              </CardDescription>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Orders</h3>
                  <p className="text-muted-foreground">
                    Your product orders will appear here once you make purchases
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Package className="h-5 w-5 text-primary" />
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">Order #{order.id.slice(-8)}</h4>
                               <Badge className={getOrderStatusColor((order as any).status_enhanced || order.status)}>
                                 {((order as any).status_enhanced || order.status).replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Placed {format(new Date(order.created_at), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold">
                            {formatPrice(order.total_amount, order.currency)}
                          </p>
                           {(order as any).escrow_status && (
                             <p className="text-sm text-muted-foreground">
                               Escrow: {(order as any).escrow_status}
                             </p>
                           )}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-muted-foreground mb-1">
                          <span>Order Progress</span>
                           <span>{getOrderProgress((order as any).status_enhanced || order.status)}%</span>
                         </div>
                         <Progress value={getOrderProgress((order as any).status_enhanced || order.status)} className="h-2" />
                      </div>

                      {/* Shipping Information */}
                      {order.shipping_address && (
                        <div className="bg-muted p-3 rounded-md mb-3">
                          <div className="flex items-center space-x-2 mb-2">
                            <MapPin className="h-4 w-4" />
                            <span className="font-medium">Shipping Address</span>
                          </div>
                          <p className="text-sm">
                            {typeof order.shipping_address === 'string' 
                              ? order.shipping_address 
                              : JSON.stringify(order.shipping_address)
                            }
                          </p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>Last updated {format(new Date(order.updated_at), 'PPp')}</span>
                        </div>
                        
                        <div className="flex space-x-2">
                          {/* Client can confirm completion */}
                          {canConfirmCompletion(order as any, 'order') && (
                            <Button
                              size="sm"
                              onClick={() => confirmCompletion('order', order.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Confirm Received
                            </Button>
                          )}
                          
                          {/* Retailer can update status */}
                          {canUpdateStatus(order as any, 'order') && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedOrder(order as any)}
                                >
                                  Update Status
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Update Order Status</DialogTitle>
                                  <DialogDescription>
                                    Update the status of order #{order.id.slice(-8)}
                                  </DialogDescription>
                                </DialogHeader>
                                
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-2">
                                    <Button
                                      variant="outline"
                                      onClick={() => handleOrderStatusUpdate(order.id, 'processing')}
                                    >
                                      Mark Processing
                                    </Button>
                                    <Button
                                      variant="outline"
                                      onClick={() => handleOrderStatusUpdate(order.id, 'shipped')}
                                    >
                                      Mark Shipped
                                    </Button>
                                    <Button
                                      variant="outline"
                                      onClick={() => handleOrderStatusUpdate(order.id, 'delivered')}
                                    >
                                      Mark Delivered
                                    </Button>
                                    <Button
                                      variant="outline"
                                      onClick={() => handleOrderStatusUpdate(order.id, 'cancelled')}
                                    >
                                      Cancel Order
                                    </Button>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label htmlFor="notes">Notes (Optional)</Label>
                                    <Textarea
                                      id="notes"
                                      value={statusNotes}
                                      onChange={(e) => setStatusNotes(e.target.value)}
                                      placeholder="Add any notes about this status update..."
                                    />
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                          
                          <Button size="sm" variant="ghost">
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Contact Support
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Service Bookings</CardTitle>
              <CardDescription>
                Track your service appointments and bookings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Service Bookings</h3>
                  <p className="text-muted-foreground">
                    Your service appointments will appear here once you book services
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div key={appointment.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Clock className="h-5 w-5 text-primary" />
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">Service Appointment</h4>
                               <Badge className={getAppointmentStatusColor((appointment as any).status_enhanced || appointment.status)}>
                                 {((appointment as any).status_enhanced || appointment.status).replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Scheduled for {format(new Date(appointment.appointment_date), 'MMM dd, yyyy HH:mm')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold">
                            {formatPrice(appointment.total_amount || (appointment as any).price, appointment.currency)}
                          </p>
                           {(appointment as any).escrow_status && (
                             <p className="text-sm text-muted-foreground">
                               Escrow: {(appointment as any).escrow_status}
                             </p>
                           )}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-muted-foreground mb-1">
                          <span>Service Progress</span>
                           <span>{getAppointmentProgress((appointment as any).status_enhanced || appointment.status)}%</span>
                         </div>
                         <Progress value={getAppointmentProgress((appointment as any).status_enhanced || appointment.status)} className="h-2" />
                      </div>

                      {/* Service Notes */}
                      {appointment.notes && (
                        <div className="bg-muted p-3 rounded-md mb-3">
                          <div className="flex items-center space-x-2 mb-2">
                            <MessageSquare className="h-4 w-4" />
                            <span className="font-medium">Service Notes</span>
                          </div>
                          <p className="text-sm">{appointment.notes}</p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>Duration: {appointment.duration_minutes} minutes</span>
                        </div>
                        
                        <div className="flex space-x-2">
                          {/* Client can confirm completion */}
                          {canConfirmCompletion(appointment as any, 'appointment') && (
                            <Button
                              size="sm"
                              onClick={() => confirmCompletion('appointment', appointment.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Confirm Completed
                            </Button>
                          )}
                          
                          {/* Vendor can update status */}
                          {canUpdateStatus(appointment as any, 'appointment') && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedAppointment(appointment as any)}
                                >
                                  Update Status
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Update Appointment Status</DialogTitle>
                                  <DialogDescription>
                                    Update the status of this service appointment
                                  </DialogDescription>
                                </DialogHeader>
                                
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-2">
                                    <Button
                                      variant="outline"
                                      onClick={() => handleAppointmentStatusUpdate(appointment.id, 'confirmed')}
                                    >
                                      Confirm
                                    </Button>
                                    <Button
                                      variant="outline"
                                      onClick={() => handleAppointmentStatusUpdate(appointment.id, 'in_progress')}
                                    >
                                      Start Service
                                    </Button>
                                    <Button
                                      variant="outline"
                                      onClick={() => handleAppointmentStatusUpdate(appointment.id, 'completed')}
                                    >
                                      Complete
                                    </Button>
                                    <Button
                                      variant="outline"
                                      onClick={() => handleAppointmentStatusUpdate(appointment.id, 'cancelled')}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label htmlFor="notes">Notes (Optional)</Label>
                                    <Textarea
                                      id="notes"
                                      value={statusNotes}
                                      onChange={(e) => setStatusNotes(e.target.value)}
                                      placeholder="Add any notes about this status update..."
                                    />
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                          
                          <Button size="sm" variant="ghost">
                            <Star className="h-4 w-4 mr-2" />
                            Leave Review
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};