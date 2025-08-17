import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Appointment {
  id: string;
  client_id: string;
  vendor_id: string;
  service_id: string;
  staff_id?: string;
  appointment_date: string;
  duration_minutes: number;
  status: string;
  total_amount: number;
  currency: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAppointmentData {
  vendor_id: string;
  service_id: string;
  staff_id?: string;
  appointment_date: string;
  duration_minutes: number;
  total_amount: number;
  currency?: string;
  notes?: string;
}

export const useAppointments = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchAppointments = useCallback(async (userId?: string, userType?: 'client' | 'vendor') => {
    setLoading(true);
    try {
      let query = supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: true });

      if (userId && userType) {
        if (userType === 'client') {
          query = query.eq('client_id', userId);
        } else if (userType === 'vendor') {
          query = query.eq('vendor_id', userId);
        }
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching appointments:', error);
        toast({
          title: "Error",
          description: "Failed to fetch appointments",
          variant: "destructive",
        });
        return;
      }

      setAppointments(data || []);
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
  }, []);

  const createAppointment = async (appointmentData: CreateAppointmentData): Promise<Appointment | null> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to book an appointment",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert([
          {
            ...appointmentData,
            client_id: user.id,
            currency: appointmentData.currency || 'USD',
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating appointment:', error);
        toast({
          title: "Error",
          description: "Failed to book appointment",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Appointment booked successfully",
      });

      // Refresh appointments list
      await fetchAppointments(user.id, 'client');
      return data;
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast({
        title: "Error",
        description: "Failed to book appointment",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateAppointmentStatus = async (id: string, status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected'): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id);

      if (error) {
        console.error('Error updating appointment:', error);
        toast({
          title: "Error",
          description: "Failed to update appointment",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Appointment updated successfully",
      });

      // Refresh appointments list
      await fetchAppointments();
      return true;
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast({
        title: "Error",
        description: "Failed to update appointment",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    appointments,
    loading,
    fetchAppointments,
    createAppointment,
    updateAppointmentStatus,
  };
};