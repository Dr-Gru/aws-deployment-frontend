import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { 
  staffAssignmentsService, 
  StaffAssignment, 
  CreateStaffAssignmentData, 
  UpdateStaffAssignmentData 
} from '@/services/staffAssignmentsService';

export const useStaffAssignments = () => {
  const [staffAssignments, setStaffAssignments] = useState<StaffAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchStaffAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await staffAssignmentsService.getAllStaffAssignments();

      if (!response.success) {
        console.error('Error fetching staff assignments:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch staff assignments",
          variant: "destructive",
        });
        return;
      }

      setStaffAssignments(response.data || []);
    } catch (error) {
      console.error('Error fetching staff assignments:', error);
      toast({
        title: "Error",
        description: "Failed to fetch staff assignments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActiveStaffAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await staffAssignmentsService.getActiveStaffAssignments();

      if (!response.success) {
        console.error('Error fetching active staff assignments:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch active staff assignments",
          variant: "destructive",
        });
        return;
      }

      setStaffAssignments(response.data || []);
    } catch (error) {
      console.error('Error fetching active staff assignments:', error);
      toast({
        title: "Error",
        description: "Failed to fetch active staff assignments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createStaffAssignment = async (assignmentData: CreateStaffAssignmentData): Promise<StaffAssignment | null> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create staff assignments",
        variant: "destructive",
      });
      return null;
    }

    try {
      const response = await staffAssignmentsService.createStaffAssignment(assignmentData);

      if (!response.success) {
        console.error('Error creating staff assignment:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to create staff assignment",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Staff assignment created successfully",
      });

      // Refresh staff assignments list
      await fetchStaffAssignments();
      return response.data;
    } catch (error) {
      console.error('Error creating staff assignment:', error);
      toast({
        title: "Error",
        description: "Failed to create staff assignment",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateStaffAssignment = async (id: string, updates: UpdateStaffAssignmentData): Promise<StaffAssignment | null> => {
    try {
      const response = await staffAssignmentsService.updateStaffAssignment(id, updates);

      if (!response.success) {
        console.error('Error updating staff assignment:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to update staff assignment",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Staff assignment updated successfully",
      });

      // Refresh staff assignments list
      await fetchStaffAssignments();
      return response.data;
    } catch (error) {
      console.error('Error updating staff assignment:', error);
      toast({
        title: "Error",
        description: "Failed to update staff assignment",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteStaffAssignment = async (id: string): Promise<boolean> => {
    try {
      const response = await staffAssignmentsService.deleteStaffAssignment(id);

      if (!response.success) {
        console.error('Error deleting staff assignment:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to delete staff assignment",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "Staff assignment deleted successfully",
      });

      // Refresh staff assignments list
      await fetchStaffAssignments();
      return true;
    } catch (error) {
      console.error('Error deleting staff assignment:', error);
      toast({
        title: "Error",
        description: "Failed to delete staff assignment",
        variant: "destructive",
      });
      return false;
    }
  };

  // Auto-fetch on mount
  useEffect(() => {
    fetchStaffAssignments();
  }, [fetchStaffAssignments]);

  return {
    staffAssignments,
    loading,
    fetchStaffAssignments,
    fetchActiveStaffAssignments,
    createStaffAssignment,
    updateStaffAssignment,
    deleteStaffAssignment,
  };
};