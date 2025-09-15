import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { appointmentsService } from '@/services/appointmentsService';
import { useAuth } from '@/contexts/AuthContext';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import { Calendar, Clock, User, DollarSign, Star } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ServiceBooking {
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
  services?: {
    name: string;
    description?: string;
  } | null;
  staff?: {
    name: string;
  } | null;
  profiles?: {
    business_name?: string;
    full_name?: string;
  } | null;
}

export const ServiceBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<ServiceBooking | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchBookings = async () => {
    if (!user) return;

    try {
      // Use backend API to fetch appointments
      const response = await appointmentsService.getUserAppointments();

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch appointments');
      }

      // Transform data to match frontend interface
      const transformedData = (response.data || []).map((appointment: any) => ({
        id: appointment.id,
        order_id: appointment.orderId || '',
        service_id: appointment.serviceId,
        vendor_id: appointment.vendorId,
        staff_id: appointment.staffId,
        appointment_date: appointment.appointmentDate,
        duration_minutes: appointment.durationMinutes,
        service_price: appointment.price || appointment.totalAmount,
        currency: appointment.currency,
        status: appointment.status,
        notes: appointment.notes,
        created_at: appointment.createdAt,
        updated_at: appointment.updatedAt,
        services: appointment.service ? {
          name: appointment.service.name,
          description: appointment.service.description,
        } : null,
        staff: appointment.staff ? {
          name: appointment.staff.name,
        } : null,
        profiles: appointment.vendor ? {
          business_name: appointment.vendor.businessName,
          full_name: appointment.vendor.fullName,
        } : null,
      }));

      setBookings(transformedData);
    } catch (error) {
      console.error('Error fetching service bookings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch service bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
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

  const filterBookings = (filterType: string) => {
    switch (filterType) {
      case 'upcoming':
        return bookings.filter(booking => 
          new Date(booking.appointment_date) > new Date() && 
          booking.status !== 'cancelled'
        );
      case 'past':
        return bookings.filter(booking => 
          new Date(booking.appointment_date) < new Date() ||
          booking.status === 'completed'
        );
      case 'pending':
        return bookings.filter(booking => booking.status === 'pending');
      case 'confirmed':
        return bookings.filter(booking => booking.status === 'confirmed');
      case 'completed':
        return bookings.filter(booking => booking.status === 'completed');
      default:
        return bookings;
    }
  };

  const BookingCard = ({ booking }: { booking: ServiceBooking }) => (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">{booking.services?.name || 'Service'}</span>
            <Badge variant={getStatusColor(booking.status)} className="capitalize">
              {booking.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(new Date(booking.appointment_date), 'MMM dd, yyyy')}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {format(new Date(booking.appointment_date), 'HH:mm')}
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {formatCurrency(booking.service_price, booking.currency)}
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              Provider: {booking.profiles?.business_name || booking.profiles?.full_name || 'N/A'}
            </div>
            {booking.staff?.name && (
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                Staff: {booking.staff.name}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setSelectedBooking(booking);
              setDialogOpen(true);
            }}
          >
            View Details
          </Button>
          {booking.status === 'completed' && (
            <Button 
              variant="outline" 
              size="sm"
            >
              <Star className="h-3 w-3 mr-1" />
              Review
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
            My Service Bookings
          </CardTitle>
          <CardDescription>View and manage your service appointments</CardDescription>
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
            My Service Bookings
          </CardTitle>
          <CardDescription>View and manage your service appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="past">Past</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>

            {['all', 'upcoming', 'past', 'pending', 'confirmed', 'completed'].map((filterType) => {
              const filteredBookings = filterBookings(filterType);
              
              return (
                <TabsContent key={filterType} value={filterType} className="mt-6">
                  {filteredBookings.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No bookings found</p>
                      <p className="text-sm text-muted-foreground">
                        {filterType === 'all' 
                          ? "Your service bookings will appear here" 
                          : `No ${filterType} appointments`
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredBookings.map((booking) => (
                        <BookingCard key={booking.id} booking={booking} />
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
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>
              {selectedBooking && format(new Date(selectedBooking.appointment_date), 'EEEE, MMM dd, yyyy at HH:mm')}
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <Badge variant={getStatusColor(selectedBooking.status)} className="capitalize">
                    {selectedBooking.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium">Service Price</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(selectedBooking.service_price, selectedBooking.currency)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Duration</p>
                  <p>{selectedBooking.duration_minutes} minutes</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Service</p>
                  <p>{selectedBooking.services?.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Provider</p>
                  <p>{selectedBooking.profiles?.business_name || selectedBooking.profiles?.full_name || 'N/A'}</p>
                </div>
                {selectedBooking.staff?.name && (
                  <div>
                    <p className="text-sm font-medium">Staff Member</p>
                    <p>{selectedBooking.staff.name}</p>
                  </div>
                )}
              </div>

              {selectedBooking.notes && (
                <div>
                  <h4 className="font-medium mb-2">Notes</h4>
                  <p className="text-sm text-muted-foreground">{selectedBooking.notes}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                {selectedBooking.status === 'completed' && (
                  <Button className="flex-1">
                    <Star className="h-4 w-4 mr-2" />
                    Leave Review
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