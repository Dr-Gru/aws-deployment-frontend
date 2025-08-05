import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useAppointments, type Appointment } from '@/hooks/useAppointments';
import { format, isBefore, addHours } from 'date-fns';
import { Calendar, Clock, User, MapPin, X, Star } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export const ServiceBookings = () => {
  const { appointments, loading, fetchAppointments, updateAppointmentStatus } = useAppointments();
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<string | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'default';
      case 'confirmed':
        return 'secondary';
      case 'pending':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const canCancelAppointment = (appointment: Appointment) => {
    const appointmentDate = new Date(appointment.appointment_date);
    const now = new Date();
    const cutoffTime = addHours(now, 24); // 24 hours before appointment
    
    return (
      appointment.status !== 'cancelled' &&
      appointment.status !== 'completed' &&
      isBefore(cutoffTime, appointmentDate)
    );
  };

  const handleViewDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setDialogOpen(true);
  };

  const handleCancelClick = (appointmentId: string) => {
    setAppointmentToCancel(appointmentId);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!appointmentToCancel) return;

    const success = await updateAppointmentStatus(appointmentToCancel, 'cancelled');
    if (success) {
      toast({
        title: "Appointment cancelled",
        description: "Your appointment has been cancelled successfully",
      });
      fetchAppointments(); // Refresh the list
    }
    
    setCancelDialogOpen(false);
    setAppointmentToCancel(null);
  };

  const upcomingAppointments = appointments.filter(apt => 
    apt.status !== 'cancelled' && apt.status !== 'completed'
  );
  
  const pastAppointments = appointments.filter(apt => 
    apt.status === 'completed' || apt.status === 'cancelled'
  );

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Service Bookings
          </CardTitle>
          <CardDescription>Your appointments and bookings</CardDescription>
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

  const AppointmentCard = ({ appointment, isPast = false }: { appointment: Appointment; isPast?: boolean }) => (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">{appointment.service_id}</span>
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
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              Vendor: {appointment.vendor_id}
            </div>
            {appointment.staff_id && (
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                Staff: {appointment.staff_id}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleViewDetails(appointment)}
          >
            View Details
          </Button>
          {!isPast && canCancelAppointment(appointment) && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleCancelClick(appointment.id)}
            >
              <X className="h-3 w-3 mr-1" />
              Cancel
            </Button>
          )}
          {isPast && appointment.status === 'completed' && (
            <Button 
              variant="outline" 
              size="sm"
            >
              <Star className="h-3 w-3 mr-1" />
              Rate
            </Button>
          )}
        </div>
      </div>
      
      <div className="pt-2 border-t">
        <p className="text-sm font-medium">
          Total: {formatCurrency(appointment.total_amount, appointment.currency)}
        </p>
        {appointment.duration_minutes && (
          <p className="text-sm text-muted-foreground">
            Duration: {appointment.duration_minutes} minutes
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Service Bookings
          </CardTitle>
          <CardDescription>Your appointments and bookings</CardDescription>
        </CardHeader>
        <CardContent>
          {appointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No bookings found</p>
              <p className="text-sm text-muted-foreground">Your service bookings will appear here</p>
            </div>
          ) : (
            <div className="space-y-6">
              {upcomingAppointments.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Upcoming Appointments</h3>
                  <div className="space-y-3">
                    {upcomingAppointments.map((appointment) => (
                      <AppointmentCard key={appointment.id} appointment={appointment} />
                    ))}
                  </div>
                </div>
              )}
              
              {pastAppointments.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Past Appointments</h3>
                  <div className="space-y-3">
                    {pastAppointments.map((appointment) => (
                      <AppointmentCard key={appointment.id} appointment={appointment} isPast />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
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
                  <p className="text-sm font-medium">Total Amount</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(selectedAppointment.total_amount, selectedAppointment.currency)}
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
                  <p>{selectedAppointment.service_id}</p>
                </div>
              </div>

              {selectedAppointment.notes && (
                <div>
                  <h4 className="font-medium mb-2">Notes</h4>
                  <p className="text-sm text-muted-foreground">{selectedAppointment.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this appointment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Appointment</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelConfirm}>
              Cancel Appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};