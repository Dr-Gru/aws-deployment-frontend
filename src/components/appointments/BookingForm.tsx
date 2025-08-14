import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Clock, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Service } from "@/hooks/useServices";
import { Staff, useStaff } from "@/hooks/useStaff";
import { useAppointments, CreateAppointmentData } from "@/hooks/useAppointments";
import { useVendorSchedule } from "@/hooks/useVendorSchedule";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/contexts/AuthContext";
import { useGlobalCurrency } from "@/hooks/useGlobalCurrency";

interface BookingFormProps {
  service: Service;
  onClose: () => void;
  onSuccess?: () => void;
  allowDirectCheckout?: boolean;
}

export const BookingForm = ({ service, onClose, onSuccess, allowDirectCheckout = true }: BookingFormProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingOption, setBookingOption] = useState<'book' | 'cart'>(allowDirectCheckout ? 'book' : 'cart');
  
  const { staff, fetchStaff } = useStaff();
  const { createAppointment } = useAppointments();
  const { getAvailableSlots, fetchScheduleSlots } = useVendorSchedule();
  const { addService } = useCart();
  const { user } = useAuth();
  const { formatPrice } = useGlobalCurrency();

  useEffect(() => {
    // Fetch staff for this vendor
    fetchStaff(service.vendor_id);
    // Fetch vendor schedule
    fetchScheduleSlots(service.vendor_id);
  }, [service.vendor_id, fetchStaff, fetchScheduleSlots]);

  // Generate time slots for the day (9 AM to 6 PM every 30 minutes)
  const generateTimeSlots = () => {
    if (!selectedDate) return [];
    
    const slots = [];
    for (let hour = 9; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 18 && minute > 0) break; // Stop at 6:00 PM
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  const getAvailableTimeSlotsForDate = () => {
    if (!selectedDate) return [];
    
    const allSlots = generateTimeSlots();
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const availableSlots = getAvailableSlots(service.vendor_id, dateStr);
    
    // If no specific slots are blocked, show all slots
    if (availableSlots.length === 0) {
      return allSlots;
    }
    
    // Only show time slots that are not blocked
    return allSlots.filter(time => 
      availableSlots.some(slot => slot.slot_time === time)
    );
  };

  const timeSlots = getAvailableTimeSlotsForDate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
      return;
    }

    if (!user) {
      // Redirect to auth for login
      window.location.href = '/auth?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }

    setIsSubmitting(true);

    try {
      if (bookingOption === 'cart') {
        // Add to cart instead of booking directly
        addService(service, {
          date: selectedDate.toISOString().split('T')[0],
          time: selectedTime,
          staff_id: selectedStaff && selectedStaff !== "any" ? selectedStaff : undefined,
        });
        
        onSuccess?.();
        onClose();
        return;
      }

      // Combine date and time for direct booking
      const appointmentDateTime = new Date(selectedDate);
      const [hours, minutes] = selectedTime.split(':').map(Number);
      appointmentDateTime.setHours(hours, minutes, 0, 0);

      const appointmentData: CreateAppointmentData = {
        vendor_id: service.vendor_id,
        service_id: service.id,
         staff_id: selectedStaff && selectedStaff !== "any" ? selectedStaff : undefined,
        appointment_date: appointmentDateTime.toISOString(),
        duration_minutes: service.duration_minutes,
        total_amount: service.price,
        currency: service.currency,
        notes: notes || undefined,
      };

      const result = await createAppointment(appointmentData);
      
      if (result) {
        onSuccess?.();
        onClose();
      }
    } catch (error) {
      console.error('Error processing appointment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Book Appointment</CardTitle>
        <CardDescription>
          Book your appointment for {service.name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Service Details */}
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-medium mb-2">{service.name}</h3>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {service.duration_minutes} minutes
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                {formatPrice(service.price)}
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div className="space-y-2">
            <Label htmlFor="date">Select Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date() || date.getDay() === 0} // Disable past dates and Sundays
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time Selection */}
          <div className="space-y-2">
            <Label htmlFor="time">Select Time</Label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a time slot" />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map((time) => (
                  <SelectItem key={time} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Staff Selection - Enhanced with specialties info */}
          {staff.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="staff">Choose Your Preferred Staff (Optional)</Label>
              <p className="text-sm text-muted-foreground">
                Select a staff member or leave empty for automatic assignment
              </p>
              <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                <SelectTrigger>
                  <SelectValue placeholder="Any available staff member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any available staff member</SelectItem>
                  {staff.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{member.name}</span>
                        {member.specialties && member.specialties.length > 0 && (
                          <span className="text-xs text-muted-foreground">
                            Specializes in: {member.specialties.join(', ')}
                          </span>
                        )}
                        {member.bio && (
                          <span className="text-xs text-muted-foreground line-clamp-1">
                            {member.bio}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any special requests or information..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Booking Options - Only show if direct booking is allowed */}
          {allowDirectCheckout && (
            <div className="space-y-3">
              <Label>Booking Option</Label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="bookingOption"
                    value="book"
                    checked={bookingOption === 'book'}
                    onChange={() => setBookingOption('book')}
                    className="form-radio"
                  />
                  <span>Book Now</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="bookingOption"
                    value="cart"
                    checked={bookingOption === 'cart'}
                    onChange={() => setBookingOption('cart')}
                    className="form-radio"
                  />
                  <span>Add to Cart</span>
                </label>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={!selectedDate || !selectedTime || isSubmitting}
            >
              {isSubmitting ? "Processing..." : (
                bookingOption === 'cart' ? "Add to Cart" : "Book Appointment"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};