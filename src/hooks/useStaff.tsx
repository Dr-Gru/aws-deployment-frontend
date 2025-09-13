import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { servicesService, Staff, CreateStaffData, UpdateStaffData } from '@/services/servicesService';

export const useStaff = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchStaff = useCallback(async (vendorId?: string) => {
    setLoading(true);
    try {
      const response = await servicesService.getStaffByVendorId(vendorId);
      console.log('🔍 FETCHED STAFF:', response.data);

      if (!response.success) {
        console.error('Error fetching staff:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch staff",
          variant: "destructive",
        });
        return;
      }

      setStaff(response.data || []);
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
      const response = await servicesService.createStaff(staffData);

      if (!response.success) {
        console.error('Error creating staff:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to add staff member",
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
      return response.data;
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

  const updateStaff = async (id: string, updates: UpdateStaffData): Promise<boolean> => {
    try {
      const response = await servicesService.updateStaff(id, updates);

      if (!response.success) {
        console.error('Error updating staff:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to update staff member",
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
      const response = await servicesService.deleteStaff(id);

      if (!response.success) {
        console.error('Error deleting staff:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to delete staff member",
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

  // Additional staff management functions
  const getStaffById = async (id: string): Promise<Staff | null> => {
    try {
      const response = await servicesService.getStaffById(id);
      
      if (!response.success) {
        console.error('Error fetching staff by ID:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch staff member",
          variant: "destructive",
        });
        return null;
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching staff by ID:', error);
      toast({
        title: "Error",
        description: "Failed to fetch staff member",
        variant: "destructive",
      });
      return null;
    }
  };

  const getStaffByVendorId = async (vendorId: string, isActive?: boolean): Promise<Staff[]> => {
    try {
      const response = await servicesService.getStaffByVendorId(vendorId, isActive);
      
      if (!response.success) {
        console.error('Error fetching staff by vendor ID:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch staff",
          variant: "destructive",
        });
        return [];
      }
      
      return response.data || [];
    } catch (error) {
      console.error('Error fetching staff by vendor ID:', error);
      toast({
        title: "Error",
        description: "Failed to fetch staff",
        variant: "destructive",
      });
      return [];
    }
  };

  const searchStaff = async (query: string, vendorId?: string): Promise<Staff[]> => {
    try {
      const response = await servicesService.searchStaff(query, vendorId);
      
      if (!response.success) {
        console.error('Error searching staff:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to search staff",
          variant: "destructive",
        });
        return [];
      }
      
      return response.data || [];
    } catch (error) {
      console.error('Error searching staff:', error);
      toast({
        title: "Error",
        description: "Failed to search staff",
        variant: "destructive",
      });
      return [];
    }
  };

  const getStaffBySpecialties = async (specialties: string[], vendorId?: string): Promise<Staff[]> => {
    try {
      const response = await servicesService.getStaffBySpecialties(specialties, vendorId);
      
      if (!response.success) {
        console.error('Error fetching staff by specialties:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch staff by specialties",
          variant: "destructive",
        });
        return [];
      }
      
      return response.data || [];
    } catch (error) {
      console.error('Error fetching staff by specialties:', error);
      toast({
        title: "Error",
        description: "Failed to fetch staff by specialties",
        variant: "destructive",
      });
      return [];
    }
  };

  return {
    staff,
    loading,
    fetchStaff,
    createStaff,
    updateStaff,
    deleteStaff,
    getStaffById,
    getStaffByVendorId,
    searchStaff,
    getStaffBySpecialties,
  };
};