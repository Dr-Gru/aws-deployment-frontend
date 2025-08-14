import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface VendorScheduleSlot {
  id: string;
  vendor_id: string;
  slot_date: string;
  slot_time: string;
  is_blocked: boolean;
  appointment_id?: string;
  created_at: string;
  updated_at: string;
}

export const useVendorSchedule = () => {
  const [scheduleSlots, setScheduleSlots] = useState<VendorScheduleSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchScheduleSlots = useCallback(async (vendorId?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('vendor_schedule_slots')
        .select('*')
        .order('slot_date', { ascending: true })
        .order('slot_time', { ascending: true });

      if (vendorId) {
        query = query.eq('vendor_id', vendorId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching schedule slots:', error);
        toast({
          title: "Error",
          description: "Failed to fetch schedule",
          variant: "destructive",
        });
        return;
      }

      setScheduleSlots(data || []);
    } catch (error) {
      console.error('Error fetching schedule slots:', error);
      toast({
        title: "Error",
        description: "Failed to fetch schedule",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleSlotAvailability = async (date: string, time: string, isBlocked: boolean): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to manage schedule",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('vendor_schedule_slots')
        .upsert(
          {
            vendor_id: user.id,
            slot_date: date,
            slot_time: time,
            is_blocked: isBlocked,
          },
          {
            onConflict: 'vendor_id,slot_date,slot_time'
          }
        )
        .select()
        .single();

      if (error) {
        console.error('Error updating schedule slot:', error);
        toast({
          title: "Error",
          description: "Failed to update schedule",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: `Time slot ${isBlocked ? 'blocked' : 'opened'}`,
      });

      // Refresh schedule
      await fetchScheduleSlots(user.id);
      return true;
    } catch (error) {
      console.error('Error updating schedule slot:', error);
      toast({
        title: "Error",
        description: "Failed to update schedule",
        variant: "destructive",
      });
      return false;
    }
  };

  const getAvailableSlots = (vendorId: string, date: string) => {
    return scheduleSlots.filter(slot => 
      slot.vendor_id === vendorId && 
      slot.slot_date === date && 
      !slot.is_blocked
    );
  };

  const isSlotBlocked = (vendorId: string, date: string, time: string) => {
    const slot = scheduleSlots.find(s => 
      s.vendor_id === vendorId && 
      s.slot_date === date && 
      s.slot_time === time
    );
    return slot?.is_blocked || false;
  };

  // Set up real-time subscription for schedule changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('vendor-schedule-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'vendor_schedule_slots',
          filter: `vendor_id=eq.${user.id}`
        },
        () => {
          fetchScheduleSlots(user.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchScheduleSlots]);

  return {
    scheduleSlots,
    loading,
    fetchScheduleSlots,
    toggleSlotAvailability,
    getAvailableSlots,
    isSlotBlocked,
  };
};