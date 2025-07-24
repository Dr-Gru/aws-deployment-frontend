import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Staff {
  id: string;
  vendor_id: string;
  name: string;
  bio?: string;
  specialties?: string[];
  image_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateStaffData {
  name: string;
  bio?: string;
  specialties?: string[];
  image_url?: string;
}

export const useStaff = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchStaff = useCallback(async (vendorId?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('staff')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (vendorId) {
        query = query.eq('vendor_id', vendorId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching staff:', error);
        toast({
          title: "Error",
          description: "Failed to fetch staff",
          variant: "destructive",
        });
        return;
      }

      setStaff(data || []);
    } catch (error) {
      console.error('Error fetching staff:', error);
      toast({
        title: "Error",
        description: "Failed to fetch staff",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createStaff = async (staffData: CreateStaffData): Promise<Staff | null> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to add staff",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('staff')
        .insert([
          {
            ...staffData,
            vendor_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating staff:', error);
        toast({
          title: "Error",
          description: "Failed to add staff member",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Staff member added successfully",
      });

      // Refresh staff list
      await fetchStaff(user.id);
      return data;
    } catch (error) {
      console.error('Error creating staff:', error);
      toast({
        title: "Error",
        description: "Failed to add staff member",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateStaff = async (id: string, updates: Partial<CreateStaffData>): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('staff')
        .update(updates)
        .eq('id', id)
        .eq('vendor_id', user?.id);

      if (error) {
        console.error('Error updating staff:', error);
        toast({
          title: "Error",
          description: "Failed to update staff member",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Staff member updated successfully",
      });

      // Refresh staff list
      await fetchStaff(user?.id);
      return true;
    } catch (error) {
      console.error('Error updating staff:', error);
      toast({
        title: "Error",
        description: "Failed to update staff member",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteStaff = async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('staff')
        .update({ is_active: false })
        .eq('id', id)
        .eq('vendor_id', user?.id);

      if (error) {
        console.error('Error deleting staff:', error);
        toast({
          title: "Error",
          description: "Failed to delete staff member",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Staff member deleted successfully",
      });

      // Refresh staff list
      await fetchStaff(user?.id);
      return true;
    } catch (error) {
      console.error('Error deleting staff:', error);
      toast({
        title: "Error",
        description: "Failed to delete staff member",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    staff,
    loading,
    fetchStaff,
    createStaff,
    updateStaff,
    deleteStaff,
  };
};