import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrency } from '@/hooks/useCurrency';
import { toast } from '@/hooks/use-toast';
import { servicesService, Service, CreateServiceData, UpdateServiceData } from '@/services/servicesService';

export const useServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { code: systemCurrency } = useCurrency();

  const fetchServices = useCallback(async (vendorId?: string) => {
    setLoading(true);
    try {
      let response;
      
      if (vendorId) {
        // For vendor management, get user's services (all services, active and inactive)
        response = await servicesService.getUserServices();
      } else {
        // For public view, only show active services
        response = await servicesService.getAllServices(undefined, true);
      }

      if (!response.success) {
        console.error('Error fetching services:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch services",
          variant: "destructive",
        });
        return;
      }

      setServices(response.data || []);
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
      const response = await servicesService.createService({
        ...serviceData,
        currency: serviceData.currency || 'KES', // Default to KES currency
      });

      if (!response.success) {
        console.error('Error creating service:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to create service",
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
      return response.data;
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

  const updateService = async (id: string, updates: UpdateServiceData): Promise<boolean> => {
    try {
      const response = await servicesService.updateService(id, updates);

      if (!response.success) {
        console.error('Error updating service:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to update service",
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
      const response = await servicesService.deleteService(id);

      if (!response.success) {
        console.error('Error deleting service:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to delete service",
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
    getServicesByCategoryId: servicesService.getServicesByCategoryId,
  };
};