import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface StaffAssignment {
  id: string;
  user_id: string;
  role: 'support' | 'business_dev';
  permissions: {
    tickets?: boolean;
    business_verification?: boolean;
    user_management?: boolean;
    reports?: boolean;
    settings?: boolean;
  };
  assigned_by: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  user_profile?: {
    full_name: string;
    email: string;
    role: string;
  };
}

export interface CreateStaffAssignmentData {
  user_id: string;
  role: 'support' | 'business_dev';
  permissions: {
    tickets?: boolean;
    business_verification?: boolean;
    user_management?: boolean;
    reports?: boolean;
    settings?: boolean;
  };
}

export const useStaffAssignments = () => {
  const [assignments, setAssignments] = useState<StaffAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const { userProfile } = useAuth();

  // Fetch staff assignments
  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('staff_assignments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch user profiles for each assignment
      const assignmentsWithProfiles: StaffAssignment[] = [];
      
      for (const assignment of data || []) {
        const assignmentWithProfile: StaffAssignment = {
          ...assignment,
          role: assignment.role as 'support' | 'business_dev',
          permissions: (assignment.permissions as any) || {}
        };

        // Fetch user profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, email, role')
          .eq('id', assignment.user_id)
          .single();
        
        if (profileData) {
          assignmentWithProfile.user_profile = profileData;
        }

        assignmentsWithProfiles.push(assignmentWithProfile);
      }

      setAssignments(assignmentsWithProfiles);
    } catch (error: any) {
      console.error('Error fetching staff assignments:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch staff assignments',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Create staff assignment
  const createAssignment = async (assignmentData: CreateStaffAssignmentData) => {
    try {
      const { data, error } = await supabase
        .from('staff_assignments')
        .insert([{
          ...assignmentData,
          assigned_by: userProfile?.id,
        }] as any)
        .select('*')
        .single();

      if (error) throw error;

      // Fetch user profile for the new assignment
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, email, role')
        .eq('id', data.user_id)
        .single();

      const newAssignment: StaffAssignment = {
        ...data,
        role: data.role as 'support' | 'business_dev',
        permissions: (data.permissions as any) || {},
        user_profile: profileData || undefined
      };

      setAssignments(prev => [newAssignment, ...prev]);
      
      // Log the assignment in audit logs
      await supabase
        .from('role_audit_logs')
        .insert({
          user_id: data.user_id,
          action: 'staff_role_assigned',
          new_data: { role: data.role, permissions: data.permissions },
          changed_by: userProfile?.id
        });

      toast({
        title: 'Success',
        description: 'Staff assignment created successfully',
      });

      return newAssignment;
    } catch (error: any) {
      console.error('Error creating staff assignment:', error);
      toast({
        title: 'Error',
        description: 'Failed to create staff assignment',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Update staff assignment
  const updateAssignment = async (
    assignmentId: string, 
    updates: Partial<CreateStaffAssignmentData>
  ) => {
    try {
      const existingAssignment = assignments.find(a => a.id === assignmentId);
      
      const { data, error } = await supabase
        .from('staff_assignments')
        .update(updates)
        .eq('id', assignmentId)
        .select('*')
        .single();

      if (error) throw error;

      const updatedAssignment: StaffAssignment = {
        ...data,
        role: data.role as 'support' | 'business_dev',
        permissions: (data.permissions as any) || {},
        user_profile: existingAssignment?.user_profile
      };

      setAssignments(prev =>
        prev.map(assignment => 
          assignment.id === assignmentId ? updatedAssignment : assignment
        )
      );

      // Log the change in audit logs
      await supabase
        .from('role_audit_logs')
        .insert({
          user_id: data.user_id,
          action: 'staff_role_updated',
          old_data: existingAssignment ? { 
            role: existingAssignment.role, 
            permissions: existingAssignment.permissions 
          } : null,
          new_data: { role: data.role, permissions: data.permissions },
          changed_by: userProfile?.id
        });

      toast({
        title: 'Success',
        description: 'Staff assignment updated successfully',
      });

      return updatedAssignment;
    } catch (error: any) {
      console.error('Error updating staff assignment:', error);
      toast({
        title: 'Error',
        description: 'Failed to update staff assignment',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Deactivate staff assignment
  const deactivateAssignment = async (assignmentId: string) => {
    try {
      const existingAssignment = assignments.find(a => a.id === assignmentId);
      
      const { error } = await supabase
        .from('staff_assignments')
        .update({ is_active: false })
        .eq('id', assignmentId);

      if (error) throw error;

      setAssignments(prev =>
        prev.map(assignment => 
          assignment.id === assignmentId 
            ? { ...assignment, is_active: false }
            : assignment
        )
      );

      // Log the deactivation
      if (existingAssignment) {
        await supabase
          .from('role_audit_logs')
          .insert({
            user_id: existingAssignment.user_id,
            action: 'staff_role_deactivated',
            old_data: { 
              role: existingAssignment.role, 
              permissions: existingAssignment.permissions,
              is_active: true
            },
            new_data: { is_active: false },
            changed_by: userProfile?.id
          });
      }

      toast({
        title: 'Success',
        description: 'Staff assignment deactivated successfully',
      });
    } catch (error: any) {
      console.error('Error deactivating staff assignment:', error);
      toast({
        title: 'Error',
        description: 'Failed to deactivate staff assignment',
        variant: 'destructive',
      });
    }
  };

  // Get available users for staff assignment (admins and users without current staff roles)
  const getAvailableUsers = async () => {
    try {
      // Get all non-admin users
      const { data: users, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role')
        .neq('role', 'admin');

      if (error) throw error;

      // Filter out users who already have active staff assignments
      const activeStaffUserIds = assignments
        .filter(a => a.is_active)
        .map(a => a.user_id);

      const availableUsers = (users || []).filter(
        user => !activeStaffUserIds.includes(user.id)
      );

      return availableUsers;
    } catch (error: any) {
      console.error('Error fetching available users:', error);
      return [];
    }
  };

  // Check if current user has staff role with specific permission
  const hasStaffPermission = (permission: keyof StaffAssignment['permissions']) => {
    if (!userProfile) return false;
    
    const userAssignment = assignments.find(
      a => a.user_id === userProfile.id && a.is_active
    );

    return userAssignment?.permissions[permission] === true;
  };

  // Get current user's staff role
  const getCurrentUserStaffRole = () => {
    if (!userProfile) return null;
    
    return assignments.find(
      a => a.user_id === userProfile.id && a.is_active
    );
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  return {
    assignments,
    loading,
    fetchAssignments,
    createAssignment,
    updateAssignment,
    deactivateAssignment,
    getAvailableUsers,
    hasStaffPermission,
    getCurrentUserStaffRole,
  };
};