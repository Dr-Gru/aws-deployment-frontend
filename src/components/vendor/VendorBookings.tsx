import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import { Calendar, Clock, User, DollarSign, CheckCircle, XCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ServiceAppointment {
  id: string;
  order_id: string;
  service_id: string;
  vendor_id: string;
  staff_id?: string;
  appointment_date: string;
  duration_minutes: number;
  service_price: number;
  currency: string;
  status: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  orders?: {
    customer_email: string;
    customer_phone?: string;
    user_id?: string;
  } | null;
  services?: {
    name: string;
    description?: string;
  } | null;
  staff?: {
    name: string;
  } | null;
}

export const VendorBookings = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<ServiceAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<ServiceAppointment | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchAppointments = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('service_appointments')
        .select(`
          *,
          orders (
            customer_email,
            customer_phone,
            user_id
          ),
          services (
            name,
            description
          ),
          staff:staff (
            name
          )
        `)
        .eq('vendor_id', user.id)
        .order('appointment_date', { ascending: true });

      if (error) {
        throw error;
      }

      setAppointments((data || []) as any);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast({
        title: "Error",
        description: "Failed to fetch appointments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'completed':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const updateAppointmentStatus = async (appointmentId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('service_appointments')
        .update({ status: newStatus })
        .eq('id', appointmentId);

      if (error) {
        throw error;
      }

      toast({
        title: "Status updated",
        description: `Appointment ${newStatus} successfully`,
      });

      fetchAppointments(); // Refresh the list
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast({
        title: "Error",
        description: "Failed to update appointment status",
        variant: "destructive",
      });
    }
  };

  const filterAppointments = (filterType: string) => {
    const now = new Date();
    
    switch (filterType) {
      case 'today':
        return appointments.filter(apt => isToday(new Date(apt.appointment_date)));
      case 'tomorrow':
        return appointments.filter(apt => isTomorrow(new Date(apt.appointment_date)));
      case 'this-week':
        return appointments.filter(apt => isThisWeek(new Date(apt.appointment_date)));
      case 'pending':
        return appointments.filter(apt => apt.status === 'pending');
      case 'confirmed':
        return appointments.filter(apt => apt.status === 'confirmed');
      case 'completed':
        return appointments.filter(apt => apt.status === 'completed');
      default:
        return appointments;
    }
  };

  const AppointmentCard = ({ appointment }: { appointment: ServiceAppointment }) => (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">{appointment.services?.name || 'Service'}</span>
            <Badge variant={getStatusColor(appointment.status)} className="capitalize">
              {appointment.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(new Date(appointment.appointment_date), 'MMM dd, yyyy')}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {format(new Date(appointment.appointment_date), 'HH:mm')}
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {formatCurrency(appointment.service_price, appointment.currency)}
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              Client: {appointment.orders?.customer_email}
            </div>
            {appointment.staff?.name && (
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                Staff: {appointment.staff.name}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setSelectedAppointment(appointment);
              setDialogOpen(true);
            }}
          >
            View Details
          </Button>
          {appointment.status === 'pending' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Confirm
            </Button>
          )}
          {appointment.status === 'confirmed' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Complete
            </Button>
          )}
          {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
            >
              <XCircle className="h-3 w-3 mr-1" />
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Service Bookings
          </CardTitle>
          <CardDescription>Manage your appointment bookings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-24 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Service Bookings
          </CardTitle>
          <CardDescription>Manage your appointment bookings</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="tomorrow">Tomorrow</TabsTrigger>
              <TabsTrigger value="this-week">This Week</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>

            {['all', 'today', 'tomorrow', 'this-week', 'pending', 'confirmed', 'completed'].map((filterType) => {
              const filteredAppointments = filterAppointments(filterType);
              
              return (
                <TabsContent key={filterType} value={filterType} className="mt-6">
                  {filteredAppointments.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No appointments found</p>
                      <p className="text-sm text-muted-foreground">
                        {filterType === 'all' 
                          ? "Your appointment bookings will appear here" 
                          : `No appointments for ${filterType.replace('-', ' ')}`
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredAppointments.map((appointment) => (
                        <AppointmentCard key={appointment.id} appointment={appointment} />
                      ))}
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
            <DialogDescription>
              {selectedAppointment && format(new Date(selectedAppointment.appointment_date), 'EEEE, MMM dd, yyyy at HH:mm')}
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <Badge variant={getStatusColor(selectedAppointment.status)} className="capitalize">
                    {selectedAppointment.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium">Service Price</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(selectedAppointment.service_price, selectedAppointment.currency)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Duration</p>
                  <p>{selectedAppointment.duration_minutes} minutes</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Service</p>
                  <p>{selectedAppointment.services?.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Client Email</p>
                  <p>{selectedAppointment.orders?.customer_email}</p>
                </div>
                {selectedAppointment.orders?.customer_phone && (
                  <div>
                    <p className="text-sm font-medium">Client Phone</p>
                    <p>{selectedAppointment.orders.customer_phone}</p>
                  </div>
                )}
              </div>

              {selectedAppointment.staff?.name && (
                <div>
                  <p className="text-sm font-medium">Assigned Staff</p>
                  <p>{selectedAppointment.staff.name}</p>
                </div>
              )}

              {selectedAppointment.notes && (
                <div>
                  <h4 className="font-medium mb-2">Notes</h4>
                  <p className="text-sm text-muted-foreground">{selectedAppointment.notes}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                {selectedAppointment.status === 'pending' && (
                  <Button 
                    onClick={() => {
                      updateAppointmentStatus(selectedAppointment.id, 'confirmed');
                      setDialogOpen(false);
                    }}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm Appointment
                  </Button>
                )}
                {selectedAppointment.status === 'confirmed' && (
                  <Button 
                    onClick={() => {
                      updateAppointmentStatus(selectedAppointment.id, 'completed');
                      setDialogOpen(false);
                    }}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark Complete
                  </Button>
                )}
                {(selectedAppointment.status === 'pending' || selectedAppointment.status === 'confirmed') && (
                  <Button 
                    variant="destructive"
                    onClick={() => {
                      updateAppointmentStatus(selectedAppointment.id, 'cancelled');
                      setDialogOpen(false);
                    }}
                    className="flex-1"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel Appointment
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};