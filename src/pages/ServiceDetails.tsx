import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useServices } from '@/hooks/useServices';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { useAuth } from '@/contexts/AuthContext';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Clock, ArrowLeft, User, Star, CalendarIcon, DollarSign } from 'lucide-react';
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useStaff } from "@/hooks/useStaff";
import { useAppointments, CreateAppointmentData } from "@/hooks/useAppointments";
import { useVendorSchedule } from "@/hooks/useVendorSchedule";
import { useCart } from "@/hooks/useCart";
import { GuestCheckoutModal } from '@/components/checkout/GuestCheckoutModal';
import { useEffect } from 'react';

const ServiceDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { services, loading } = useServices();
  const { formatPrice } = useGlobalCurrency();
  const { user } = useAuth();
  const { getBooleanSetting } = useCMSSettings();
  const [showGuestModal, setShowGuestModal] = useState(false);
  
  // Booking form state
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Hooks for booking functionality
  const { staff, fetchStaff } = useStaff();
  const { createAppointment } = useAppointments();
  const { getAvailableSlots, fetchScheduleSlots } = useVendorSchedule();
  const { addService } = useCart();

  const service = services.find(s => s.id === id);
  const isGuestCheckoutEnabled = getBooleanSetting('allow_checkout_without_login');

  useEffect(() => {
    if (service) {
      // Fetch staff for this vendor
      fetchStaff(service.vendor_id);
      // Fetch vendor schedule
      fetchScheduleSlots(service.vendor_id);
    }
  }, [service?.vendor_id, fetchStaff, fetchScheduleSlots]);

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
    if (!selectedDate || !service) return [];
    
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

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime || !service) {
      return;
    }

    // Show guest modal if user is not authenticated
    if (!user) {
      if (isGuestCheckoutEnabled) {
        setShowGuestModal(true);
      } else {
        navigate('/auth');
      }
      return;
    }

    // Process booking for authenticated users
    await processBooking();
  };

  const processBooking = async () => {
    if (!service || !selectedDate || !selectedTime) return;
    
    setIsSubmitting(true);

    try {
      // Combine date and time for booking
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
        navigate('/checkout');
      }
    } catch (error) {
      console.error('Error processing appointment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const processGuestBooking = async () => {
    if (!service || !selectedDate || !selectedTime) return;
    
    setIsSubmitting(true);

    try {
      // For guest users, add service to cart with booking details
      const appointmentDateTime = new Date(selectedDate);
      const [hours, minutes] = selectedTime.split(':').map(Number);
      appointmentDateTime.setHours(hours, minutes, 0, 0);

      const serviceWithBookingDetails = {
        ...service,
        booking_details: {
          appointment_date: appointmentDateTime.toISOString(),
          staff_id: selectedStaff && selectedStaff !== "any" ? selectedStaff : undefined,
          notes: notes || undefined,
        }
      };

      addService(serviceWithBookingDetails);
      navigate('/checkout?mode=guest');
    } catch (error) {
      console.error('Error processing guest booking:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestBooking = () => {
    setShowGuestModal(false);
    processGuestBooking();
  };

  const handleSignInBooking = () => {
    setShowGuestModal(false);
    navigate('/auth?redirect=' + encodeURIComponent('/checkout?mode=user'));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-48 mb-4" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="aspect-square bg-muted rounded-lg" />
            <div className="space-y-4">
              <div className="h-8 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
              <div className="h-6 bg-muted rounded w-1/4" />
              <div className="h-12 bg-muted rounded w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Service Not Found</h1>
        <p className="text-muted-foreground mb-6">The service you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/services')}>
          Browse Services
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{service.name}</h1>
          {service.category && (
            <Badge variant="secondary" className="mt-2">
              {service.category}
            </Badge>
          )}
        </div>
      </div>

      {/* Service Price and Key Info */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="text-3xl font-bold">
            {formatPrice(service.price)}
          </div>
          <div className="flex items-center space-x-2">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-muted-foreground">4.8 (89 reviews)</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {service.duration_minutes} minutes
          </div>
          <div className="flex items-center gap-1">
            <User className="h-4 w-4" />
            Professional Service
          </div>
        </div>
      </div>


      {/* Service Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Service Image */}
        <div className="space-y-4">
          {service.image_url ? (
            <div className="aspect-square overflow-hidden rounded-lg border">
              <img
                src={service.image_url}
                alt={service.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
              <User className="h-24 w-24 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Service Info and Booking Form */}
        <div className="space-y-6">
          {service.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {service.description}
              </p>
            </div>
          )}

          {/* Service Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Service Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-1 gap-4 text-sm">
                <div>
                  <span className="font-medium">Duration:</span>
                  <span className="ml-2 text-muted-foreground">{service.duration_minutes} minutes</span>
                </div>
                <div>
                  <span className="font-medium">Category:</span>
                  <span className="ml-2 text-muted-foreground">{service.category || 'General Service'}</span>
                </div>
                <div>
                  <span className="font-medium">Service Type:</span>
                  <span className="ml-2 text-muted-foreground">In-Person Appointment</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Booking Form */}
          <Card>
            <CardHeader>
              <CardTitle>Book Appointment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBookingSubmit} className="space-y-6">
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
                        disabled={(date) => date < new Date() || date.getDay() === 0}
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

                {/* Staff Selection */}
                {staff.length > 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="staff">Choose Your Preferred Staff (Optional)</Label>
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

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full py-6 text-lg"
                  size="lg"
                  disabled={!selectedDate || !selectedTime || isSubmitting}
                >
                  {isSubmitting ? "Processing..." : "Book Appointment"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Guest Checkout Modal */}
      {showGuestModal && (
        <GuestCheckoutModal
          isOpen={showGuestModal}
          onClose={() => setShowGuestModal(false)}
          onGuestCheckout={handleGuestBooking}
          onSignInCheckout={handleSignInBooking}
        />
      )}
    </div>
  );
};

export default ServiceDetails;