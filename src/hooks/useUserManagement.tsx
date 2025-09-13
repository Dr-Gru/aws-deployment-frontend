import { useState, useEffect, useCallback } from 'react';
import { userService, User, CreateUserDto, UpdateProfileDto } from '@/services';

export const useUserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getAllUsers();
      if (response.success && response.data) {
        setUsers(response.data);
      } else {
        setError(response.error || 'Failed to fetch users');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new user
  const createUser = useCallback(async (userData: CreateUserDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.createUser(userData);
      if (response.success && response.data) {
        setUsers(prev => [...prev, response.data!]);
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to create user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user profile
  const updateUserProfile = useCallback(async (userId: string, updateData: UpdateProfileDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.updateProfile(updateData);
      if (response.success && response.data) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, ...response.data } : user
        ));
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to update user profile');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify user
  const verifyUser = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.verifyUser(userId);
      if (response.success && response.data) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, isVerified: true } : user
        ));
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to verify user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Suspend user
  const suspendUser = useCallback(async (userId: string, reason: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.suspendUser(userId, reason);
      if (response.success && response.data) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, isSuspended: true, suspensionReason: reason } : user
        ));
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to suspend user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Unsuspend user
  const unsuspendUser = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.unsuspendUser(userId);
      if (response.success && response.data) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, isSuspended: false, suspensionReason: undefined } : user
        ));
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to unsuspend user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete user
  const deleteUser = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.deleteUser(userId);
      if (response.success) {
        setUsers(prev => prev.filter(user => user.id !== userId));
        return { success: true };
      } else {
        setError(response.error || 'Failed to delete user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Approve user onboarding
  const approveUser = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.approveUser(userId);
      if (response.success && response.data) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, onboardingStatus: 'approved' } : user
        ));
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to approve user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Reject user onboarding
  const rejectUser = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.rejectUser(userId);
      if (response.success && response.data) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, onboardingStatus: 'rejected' } : user
        ));
        return { success: true, user: response.data };
      } else {
        setError(response.error || 'Failed to reject user');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Load users on mount
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    fetchUsers,
    createUser,
    updateUserProfile,
    verifyUser,
    suspendUser,
    unsuspendUser,
    deleteUser,
    approveUser,
    rejectUser,
  };
};
