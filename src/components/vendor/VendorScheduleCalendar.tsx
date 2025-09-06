import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { format, startOfDay, endOfDay, addHours, setHours, setMinutes } from 'date-fns';
import { Calendar as CalendarIcon, Clock, Plus, X } from 'lucide-react';

interface ScheduleSlot {
  id: string;
  vendor_id: string;
  slot_date: string;
  slot_time: string;
  is_blocked: boolean;
  appointment_id?: string;
  created_at: string;
  updated_at: string;
}

interface AvailabilitySlot {
  id: string;
  vendor_id: string;
  start_time: string;
  end_time: string;
  is_blocked: boolean;
  booking_id?: string;
  created_at: string;
  updated_at: string;
}

export const VendorScheduleCalendar = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>([]);
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  
  // Form states
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(60); // minutes
  const [blockReason, setBlockReason] = useState('');

  const fetchScheduleSlots = async (date: Date) => {
    if (!user) return;

    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      
      const { data, error } = await supabase
        .from('vendor_schedule_slots')
        .select('*')
        .eq('vendor_id', user.id)
        .eq('slot_date', dateStr)
        .order('slot_time', { ascending: true });

      if (error) {
        throw error;
      }

      setScheduleSlots(data || []);
    } catch (error) {
      console.error('Error fetching schedule slots:', error);
      toast({
        title: "Error",
        description: "Failed to fetch schedule",
        variant: "destructive",
      });
    }
  };

  const fetchAvailabilitySlots = async (date: Date) => {
    if (!user) return;

    try {
      const startDate = startOfDay(date);
      const endDate = endOfDay(date);
      
      const { data, error } = await supabase
        .from('availability_slots')
        .select('*')
        .eq('vendor_id', user.id)
        .gte('start_time', startDate.toISOString())
        .lte('end_time', endDate.toISOString())
        .order('start_time', { ascending: true });

      if (error) {
        throw error;
      }

      setAvailabilitySlots(data || []);
    } catch (error) {
      console.error('Error fetching availability slots:', error);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      setLoading(true);
      Promise.all([
        fetchScheduleSlots(selectedDate),
        fetchAvailabilitySlots(selectedDate)
      ]).finally(() => setLoading(false));
    }
  }, [selectedDate, user]);

  const generateTimeSlots = async () => {
    if (!user || !selectedDate) return;

    try {
      const slots = [];
      const start = new Date(`${format(selectedDate, 'yyyy-MM-dd')}T${startTime}`);
      const end = new Date(`${format(selectedDate, 'yyyy-MM-dd')}T${endTime}`);
      
      let current = start;
      while (current < end) {
        slots.push({
          vendor_id: user.id,
          slot_date: format(selectedDate, 'yyyy-MM-dd'),
          slot_time: format(current, 'HH:mm:ss'),
          is_blocked: false,
        });
        current = addHours(current, slotDuration / 60);
      }

      const { error } = await supabase
        .from('vendor_schedule_slots')
        .upsert(slots, {
          onConflict: 'vendor_id,slot_date,slot_time',
          ignoreDuplicates: true
        });

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: `Generated ${slots.length} time slots`,
      });

      fetchScheduleSlots(selectedDate);
      setDialogOpen(false);
    } catch (error) {
      console.error('Error generating time slots:', error);
      toast({
        title: "Error",
        description: "Failed to generate time slots",
        variant: "destructive",
      });
    }
  };

  const toggleSlotBlock = async (slotId: string, isBlocked: boolean) => {
    try {
      const { error } = await supabase
        .from('vendor_schedule_slots')
        .update({ is_blocked: !isBlocked })
        .eq('id', slotId);

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: isBlocked ? "Slot unblocked" : "Slot blocked",
      });

      fetchScheduleSlots(selectedDate);
    } catch (error) {
      console.error('Error toggling slot:', error);
      toast({
        title: "Error",
        description: "Failed to update slot",
        variant: "destructive",
      });
    }
  };

  const createAvailabilitySlot = async () => {
    if (!user || !selectedDate) return;

    try {
      const startDateTime = setMinutes(setHours(selectedDate, parseInt(startTime.split(':')[0])), parseInt(startTime.split(':')[1]));
      const endDateTime = setMinutes(setHours(selectedDate, parseInt(endTime.split(':')[0])), parseInt(endTime.split(':')[1]));

      const { error } = await supabase
        .from('availability_slots')
        .insert([{
          vendor_id: user.id,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          is_blocked: false,
        }]);

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: "Availability slot created",
      });

      fetchAvailabilitySlots(selectedDate);
      setBlockDialogOpen(false);
    } catch (error) {
      console.error('Error creating availability slot:', error);
      toast({
        title: "Error",
        description: "Failed to create availability slot",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Schedule Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Calendar */}
            <div className="space-y-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
              />
              
              <div className="flex gap-2">
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Generate Slots
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Generate Time Slots</DialogTitle>
                      <DialogDescription>
                        Create available time slots for {format(selectedDate, 'EEEE, MMM dd, yyyy')}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="start-time">Start Time</Label>
                          <Input
                            id="start-time"
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="end-time">End Time</Label>
                          <Input
                            id="end-time"
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="duration">Slot Duration (minutes)</Label>
                        <Input
                          id="duration"
                          type="number"
                          min="15"
                          max="240"
                          step="15"
                          value={slotDuration}
                          onChange={(e) => setSlotDuration(parseInt(e.target.value))}
                        />
                      </div>
                      <Button onClick={generateTimeSlots} className="w-full">
                        Generate Slots
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Clock className="h-4 w-4 mr-2" />
                      Add Availability
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Availability Block</DialogTitle>
                      <DialogDescription>
                        Create a custom availability block for {format(selectedDate, 'EEEE, MMM dd, yyyy')}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="block-start">Start Time</Label>
                          <Input
                            id="block-start"
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="block-end">End Time</Label>
                          <Input
                            id="block-end"
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                          />
                        </div>
                      </div>
                      <Button onClick={createAvailabilitySlot} className="w-full">
                        Add Availability
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Schedule for selected date */}
            <div className="space-y-4">
              <h3 className="font-semibold">
                Schedule for {format(selectedDate, 'EEEE, MMM dd, yyyy')}
              </h3>
              
              {loading ? (
                <div className="space-y-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {scheduleSlots.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No time slots generated for this date
                    </p>
                  ) : (
                    scheduleSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className={`flex items-center justify-between p-3 border rounded ${
                          slot.is_blocked ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4" />
                          <span className="font-medium">
                            {format(new Date(`2000-01-01T${slot.slot_time}`), 'HH:mm')}
                          </span>
                          <Badge variant={slot.is_blocked ? 'destructive' : 'default'}>
                            {slot.is_blocked ? 'Blocked' : 'Available'}
                          </Badge>
                          {slot.appointment_id && (
                            <Badge variant="secondary">Booked</Badge>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleSlotBlock(slot.id, slot.is_blocked)}
                          disabled={!!slot.appointment_id}
                        >
                          {slot.is_blocked ? 'Unblock' : 'Block'}
                        </Button>
                      </div>
                    ))
                  )}
                  
                  {/* Availability slots */}
                  {availabilitySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between p-3 border rounded bg-blue-50 border-blue-200"
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">
                          {format(new Date(slot.start_time), 'HH:mm')} - {format(new Date(slot.end_time), 'HH:mm')}
                        </span>
                        <Badge variant="secondary">Availability Block</Badge>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          // Delete availability slot
                          supabase
                            .from('availability_slots')
                            .delete()
                            .eq('id', slot.id)
                            .then(() => {
                              toast({
                                title: "Success",
                                description: "Availability slot removed",
                              });
                              fetchAvailabilitySlots(selectedDate);
                            });
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};