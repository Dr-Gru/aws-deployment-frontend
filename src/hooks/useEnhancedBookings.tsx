import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

export interface Booking {
  id: string;
  client_id: string;
  vendor_id: string;
  service_id: string;
  staff_id?: string;
  appointment_date: string;
  start_time?: string;
  end_time?: string;
  duration_minutes: number;
  total_amount: number;
  price?: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  notes?: string;
  created_at: string;
  updated_at: string;
  service?: {
    name: string;
    description?: string;
    image_url?: string;
  };
  vendor?: {
    full_name?: string;
    business_name?: string;
  };
  staff?: {
    name: string;
    specialties?: string[];
  };
}

export interface CreateBookingPayload {
  vendor_id: string;
  service_id: string;
  staff_id?: string;
  appointment_date: string;
  start_time?: string;
  end_time?: string;
  duration_minutes: number;
  total_amount: number;
  currency?: string;
  notes?: string;
}

export interface AvailabilitySlot {
  id: string;
  vendor_id: string;
  staff_id?: string;
  start_time: string;
  end_time: string;
  is_blocked: boolean;
  booking_id?: string;
}

export const useEnhancedBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { currency: defaultCurrency } = useGlobalCurrency();

  const fetchBookings = useCallback(async (filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    vendorId?: string;
  }) => {
    if (!user) return;

    setLoading(true);
    try {
      let query = supabase
        .from('appointments')
        .select(`
          *,
          services (
            name,
            description,
            image_url
          ),
          profiles!appointments_vendor_id_fkey (
            full_name,
            business_name
          ),
          staff (
            name,
            specialties
          )
        `)
        .order('appointment_date', { ascending: false });

      // Apply filters
      if (filters?.status) {
        query = query.eq('status', filters.status as 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected');
      }
      if (filters?.dateFrom) {
        query = query.gte('appointment_date', filters.dateFrom);
      }
      if (filters?.dateTo) {
        query = query.lte('appointment_date', filters.dateTo);
      }
      if (filters?.vendorId) {
        query = query.eq('vendor_id', filters.vendorId);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createBooking = async (payload: CreateBookingPayload): Promise<Booking | null> => {
    try {
      const currency = payload.currency || defaultCurrency;

      // Check slot availability first
      const isAvailable = await checkSlotAvailability(
        payload.vendor_id,
        payload.appointment_date,
        payload.start_time,
        payload.duration_minutes,
        payload.staff_id
      );

      if (!isAvailable) {
        toast({
          title: "Error",
          description: "Selected time slot is not available",
          variant: "destructive",
        });
        return null;
      }

      // Create booking
      const { data: booking, error: bookingError } = await supabase
        .from('appointments')
        .insert({
          client_id: user?.id,
          vendor_id: payload.vendor_id,
          service_id: payload.service_id,
          staff_id: payload.staff_id,
          appointment_date: payload.appointment_date,
          start_time: payload.start_time,
          end_time: payload.end_time,
          duration_minutes: payload.duration_minutes,
          total_amount: payload.total_amount,
          price: payload.total_amount,
          currency,
          status: 'pending',
          notes: payload.notes,
        })
        .select()
        .single();

      if (bookingError) {
        throw new Error(bookingError.message);
      }

      // Block the slot
      await blockTimeSlot(
        payload.vendor_id,
        payload.start_time || payload.appointment_date,
        payload.end_time || new Date(new Date(payload.appointment_date).getTime() + payload.duration_minutes * 60000).toISOString(),
        booking.id,
        payload.staff_id
      );

      toast({
        title: "Success",
        description: "Booking created successfully",
      });

      await fetchBookings();
      return booking;
    } catch (error) {
      console.error('Error creating booking:', error);
      toast({
        title: "Error",
        description: "Failed to create booking",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected'
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', bookingId);

      if (error) {
        throw new Error(error.message);
      }

      // If cancelled or rejected, unblock the slot
      if (status === 'cancelled' || status === 'rejected') {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
          await unblockTimeSlot(booking.vendor_id, booking.start_time || booking.appointment_date, booking.staff_id);
        }
      }

      toast({
        title: "Success",
        description: "Booking status updated successfully",
      });

      await fetchBookings();
      return true;
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast({
        title: "Error",
        description: "Failed to update booking status",
        variant: "destructive",
      });
      return false;
    }
  };

  const checkSlotAvailability = async (
    vendorId: string,
    startTime: string,
    endTime?: string,
    duration?: number,
    staffId?: string
  ): Promise<boolean> => {
    try {
      const durationMs = (typeof duration === 'number' ? duration : 60) * 60000;
      const end = endTime || new Date(new Date(startTime).getTime() + durationMs).toISOString();
      
      let query = supabase
        .from('availability_slots')
        .select('*')
        .eq('vendor_id', vendorId)
        .eq('is_blocked', true)
        .gte('end_time', startTime)
        .lte('start_time', end);

      if (staffId) {
        query = query.eq('staff_id', staffId);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      return !data || data.length === 0;
    } catch (error) {
      console.error('Error checking slot availability:', error);
      return false;
    }
  };

  const blockTimeSlot = async (
    vendorId: string,
    startTime: string,
    endTime: string,
    bookingId: string,
    staffId?: string
  ): Promise<void> => {
    try {
      const { error } = await supabase
        .from('availability_slots')
        .insert({
          vendor_id: vendorId,
          staff_id: staffId,
          start_time: startTime,
          end_time: endTime,
          is_blocked: true,
          booking_id: bookingId,
        });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Error blocking time slot:', error);
    }
  };

  const unblockTimeSlot = async (
    vendorId: string,
    startTime: string,
    staffId?: string
  ): Promise<void> => {
    try {
      let query = supabase
        .from('availability_slots')
        .update({ is_blocked: false, booking_id: null })
        .eq('vendor_id', vendorId)
        .eq('start_time', startTime);

      if (staffId) {
        query = query.eq('staff_id', staffId);
      }

      const { error } = await query;

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Error unblocking time slot:', error);
    }
  };

  const getBookingsByStatus = (status: string): Booking[] => {
    return bookings.filter(booking => booking.status === status);
  };

  const getBookingStats = () => {
    return {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      rejected: bookings.filter(b => b.status === 'rejected').length,
      totalRevenue: bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + b.total_amount, 0),
    };
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user, fetchBookings]);

  return {
    bookings,
    loading,
    fetchBookings,
    createBooking,
    updateBookingStatus,
    checkSlotAvailability,
    blockTimeSlot,
    unblockTimeSlot,
    getBookingsByStatus,
    getBookingStats,
  };
};