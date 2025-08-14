import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { useAppointments } from '@/hooks/useAppointments';
import { useVendorSchedule } from '@/hooks/useVendorSchedule';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Calendar as CalendarIcon, Clock, Users, Plus, Edit, X, CheckCircle } from 'lucide-react';
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isToday, isSameDay } from 'date-fns';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const timeSlots = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
];

export const VendorScheduleManagement = () => {
  const { user } = useAuth();
  const { appointments, loading, fetchAppointments, updateAppointmentStatus } = useAppointments();
  const { scheduleSlots, toggleSlotAvailability, fetchScheduleSlots, isSlotBlocked } = useVendorSchedule();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');

  useEffect(() => {
    if (user) {
      fetchAppointments(user.id, 'vendor');
      fetchScheduleSlots(user.id);
    }
  }, [user, fetchAppointments, fetchScheduleSlots]);

  const getWeekDays = () => {
    const start = startOfWeek(selectedDate);
    const end = endOfWeek(selectedDate);
    return eachDayOfInterval({ start, end });
  };

  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter(appointment => 
      isSameDay(new Date(appointment.appointment_date), date)
    );
  };

  const getAppointmentForSlot = (date: Date, time: string) => {
    return appointments.find(appointment => {
      const appointmentDate = new Date(appointment.appointment_date);
      const appointmentTime = format(appointmentDate, 'HH:mm');
      return isSameDay(appointmentDate, date) && appointmentTime === time;
    });
  };

  const handleToggleSlot = async (date: Date, time: string) => {
    if (!user) return;
    
    const dateStr = format(date, 'yyyy-MM-dd');
    const timeStr = time;
    const currentlyBlocked = isSlotBlocked(user.id, dateStr, timeStr);
    
    await toggleSlotAvailability(dateStr, timeStr, !currentlyBlocked);
  };

  const handleRescheduleAppointment = (appointment: any) => {
    toast({
      title: "Reschedule Appointment",
      description: `Rescheduling appointment for ${appointment.client_name}`,
    });
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    const result = await updateAppointmentStatus(appointmentId, 'cancelled');
    if (result) {
      toast({
        title: "Appointment Cancelled",
        description: "Client will be notified of the cancellation",
      });
    }
  };

  const handleConfirmAppointment = async (appointmentId: string) => {
    const result = await updateAppointmentStatus(appointmentId, 'confirmed');
    if (result) {
      toast({
        title: "Appointment Confirmed",
        description: "Client will be notified of the confirmation",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'pending': return 'secondary';
      case 'completed': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const isSlotBlockedForDate = (date: Date, time: string) => {
    if (!user) return false;
    const dateStr = format(date, 'yyyy-MM-dd');
    return isSlotBlocked(user.id, dateStr, time);
  };

  const upcomingAppointments = appointments
    .filter(appointment => new Date(appointment.appointment_date) > new Date())
    .sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Schedule Management</h2>
          <p className="text-muted-foreground">Manage your availability and appointments</p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant={viewMode === 'week' ? 'default' : 'outline'}
            onClick={() => setViewMode('week')}
          >
            Week View
          </Button>
          <Button
            variant={viewMode === 'month' ? 'default' : 'outline'}
            onClick={() => setViewMode('month')}
          >
            Month View
          </Button>
        </div>
      </div>

      <Tabs defaultValue="calendar" className="space-y-6">
        <TabsList>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming Bookings</TabsTrigger>
          <TabsTrigger value="availability">Manage Availability</TabsTrigger>
        </TabsList>

        {/* Calendar View */}
        <TabsContent value="calendar" className="space-y-6">
          {viewMode === 'week' ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    Week of {format(startOfWeek(selectedDate), 'MMM dd, yyyy')}
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedDate(addDays(selectedDate, -7))}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedDate(new Date())}
                    >
                      Today
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedDate(addDays(selectedDate, 7))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-8 gap-2">
                  {/* Time column */}
                  <div className="space-y-2">
                    <div className="h-16"></div>
                    {timeSlots.map(time => (
                      <div key={time} className="h-16 flex items-center text-sm text-muted-foreground">
                        {time}
                      </div>
                    ))}
                  </div>
                  
                  {/* Days columns */}
                  {getWeekDays().map(day => (
                    <div key={day.toISOString()} className="space-y-2">
                      {/* Day header */}
                      <div className={`h-16 flex flex-col items-center justify-center p-2 rounded ${
                        isToday(day) ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        <div className="text-xs">{format(day, 'EEE')}</div>
                        <div className="text-lg font-semibold">{format(day, 'd')}</div>
                      </div>
                      
                      {/* Time slots */}
                      {timeSlots.map(time => {
                        const appointment = getAppointmentForSlot(day, time);
                        const isBlocked = isSlotBlockedForDate(day, time);
                        
                        return (
                          <div
                            key={time}
                            className={`h-16 p-1 border rounded cursor-pointer ${
                              appointment
                                ? 'bg-primary/10 border-primary hover:bg-primary/20'
                                : isBlocked
                                ? 'bg-destructive/10 border-destructive'
                                : 'bg-background hover:bg-muted'
                            }`}
                            onClick={() => !appointment && handleToggleSlot(day, time)}
                          >
                            {appointment ? (
                              <div className="text-xs">
                                <p className="font-medium truncate">Appointment</p>
                                <p className="text-muted-foreground truncate">Client</p>
                                <Badge variant={getStatusColor(appointment.status)} className="text-xs">
                                  {appointment.status}
                                </Badge>
                              </div>
                            ) : isBlocked ? (
                              <div className="text-xs text-center pt-2">
                                <span className="text-destructive">Blocked</span>
                              </div>
                            ) : (
                              <div className="text-xs text-center pt-4 text-muted-foreground">
                                Available
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Select Date</CardTitle>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                  />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>
                    Appointments for {format(selectedDate, 'MMM dd, yyyy')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {getAppointmentsForDate(selectedDate).length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">
                        No appointments for this date
                      </p>
                    ) : (
                      getAppointmentsForDate(selectedDate).map(appointment => (
                        <div key={appointment.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">Service</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(appointment.appointment_date), 'h:mm a')}
                            </p>
                          </div>
                          <Badge variant={getStatusColor(appointment.status)}>
                            {appointment.status}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Upcoming Bookings */}
        <TabsContent value="upcoming" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No upcoming appointments</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map(appointment => (
                    <Card key={appointment.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                              <CalendarIcon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">Service</p>
                              <p className="text-sm text-muted-foreground">Client Name</p>
                              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                                <CalendarIcon className="h-3 w-3" />
                                <span>{format(new Date(appointment.appointment_date), 'MMM dd, yyyy')}</span>
                                <Clock className="h-3 w-3" />
                                <span>{format(new Date(appointment.appointment_date), 'h:mm a')}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Badge variant={getStatusColor(appointment.status)}>
                              {appointment.status}
                            </Badge>
                            
                            {appointment.status === 'pending' && (
                              <div className="flex space-x-1">
                                <Button
                                  size="sm"
                                  onClick={() => handleConfirmAppointment(appointment.id)}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to cancel this appointment? The client will be notified.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Keep Appointment</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleCancelAppointment(appointment.id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Cancel Appointment
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            )}
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRescheduleAppointment(appointment)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Manage Availability */}
        <TabsContent value="availability" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Block/Open Time Slots</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                  />
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Time Slots for {format(selectedDate, 'MMM dd, yyyy')}</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map(time => {
                        const isBlocked = isSlotBlockedForDate(selectedDate, time);
                        const appointment = getAppointmentForSlot(selectedDate, time);
                        
                        return (
                          <Button
                            key={time}
                            variant={
                              appointment ? 'default' : 
                              isBlocked ? 'destructive' : 'outline'
                            }
                            size="sm"
                            disabled={!!appointment}
                            onClick={() => handleToggleSlot(selectedDate, time)}
                            className="justify-center"
                          >
                            {time}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Availability Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded">
                    <span>Total Slots Today</span>
                    <span className="font-semibold">{timeSlots.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded">
                    <span>Blocked Slots</span>
                    <span className="font-semibold text-destructive">
                      {scheduleSlots.filter(slot => 
                        slot.vendor_id === user?.id &&
                        slot.slot_date === format(selectedDate, 'yyyy-MM-dd') &&
                        slot.is_blocked
                      ).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded">
                    <span>Booked Appointments</span>
                    <span className="font-semibold text-primary">
                      {getAppointmentsForDate(selectedDate).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded">
                    <span>Available Slots</span>
                    <span className="font-semibold text-green-600">
                      {timeSlots.length - 
                       scheduleSlots.filter(slot => 
                         slot.vendor_id === user?.id &&
                         slot.slot_date === format(selectedDate, 'yyyy-MM-dd') &&
                         slot.is_blocked
                       ).length - 
                       getAppointmentsForDate(selectedDate).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};