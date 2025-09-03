import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrency } from '@/hooks/useCurrency';
import { toast } from '@/hooks/use-toast';

export interface Service {
  id: string;
  vendor_id: string;
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  currency: string;
  category?: string;
  image_url?: string;
  category_id?: string | null;
  subcategory_id?: string | null;
  actual_service_id?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateServiceData {
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  currency?: string;
  category?: string;
  image_url?: string;
  delivery_method?: string;
  category_id?: string | null;
  subcategory_id?: string | null;
  actual_service_id?: string | null;
  metadata?: any;
  is_active?: boolean;
}

export const useServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { code: systemCurrency } = useCurrency();

  const fetchServices = useCallback(async (vendorId?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });

      if (vendorId) {
        // For vendor management, show all their services (active and inactive)
        query = query.eq('vendor_id', vendorId);
      } else {
        // For public view, only show active services
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching services:', error);
        toast({
          title: "Error",
          description: "Failed to fetch services",
          variant: "destructive",
        });
        return;
      }

      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast({
        title: "Error",
        description: "Failed to fetch services",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createService = async (serviceData: CreateServiceData): Promise<Service | null> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a service",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('services')
        .insert([
          {
            ...serviceData,
            vendor_id: user.id,
            currency: 'KES', // Force KES currency for services
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('Error creating service:', error);
        toast({
          title: "Error",
          description: "Failed to create service",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Service created successfully",
      });

      // Refresh services list
      await fetchServices(user.id);
      return data;
    } catch (error) {
      console.error('Error creating service:', error);
      toast({
        title: "Error",
        description: "Failed to create service",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateService = async (id: string, updates: Partial<CreateServiceData>): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('services')
        .update(updates)
        .eq('id', id)
        .eq('vendor_id', user?.id);

      if (error) {
        console.error('Error updating service:', error);
        toast({
          title: "Error",
          description: "Failed to update service",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Service updated successfully",
      });

      // Refresh services list
      await fetchServices(user?.id);
      return true;
    } catch (error) {
      console.error('Error updating service:', error);
      toast({
        title: "Error",
        description: "Failed to update service",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteService = async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: false })
        .eq('id', id)
        .eq('vendor_id', user?.id);

      if (error) {
        console.error('Error deleting service:', error);
        toast({
          title: "Error",
          description: "Failed to delete service",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Service deleted successfully",
      });

      // Refresh services list
      await fetchServices(user?.id);
      return true;
    } catch (error) {
      console.error('Error deleting service:', error);
      toast({
        title: "Error",
        description: "Failed to delete service",
        variant: "destructive",
      });
      return false;
    }
  };

  // Auto-fetch all services on hook initialization
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return {
    services,
    loading,
    fetchServices,
    createService,
    updateService,
    deleteService,
  };
};