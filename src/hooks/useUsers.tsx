import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';
import { 
  usersService, 
  User, 
  CreateUserData 
} from '@/services/usersService';

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      console.log('🔄 Fetching users...');
      const response = await usersService.getAllUsers();
      console.log('📡 Users API response:', response);

      if (!response.success) {
        console.error('Error fetching users:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to fetch users",
          variant: "destructive",
        });
        return;
      }

      console.log('👥 Users data:', response.data);
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = async (userData: CreateUserData): Promise<User | null> => {
    try {
      const response = await usersService.createUser(userData);

      if (!response.success) {
        console.error('Error creating user:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to create user",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "User created successfully",
      });

      // Refresh users list
      await fetchUsers();
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      toast({
        title: "Error",
        description: "Failed to create user",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateUser = async (id: string, updates: Partial<CreateUserData>): Promise<User | null> => {
    try {
      const response = await usersService.updateUser(id, updates);

      if (!response.success) {
        console.error('Error updating user:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to update user",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "User updated successfully",
      });

      // Refresh users list
      await fetchUsers();
      return response.data;
    } catch (error) {
      console.error('Error updating user:', error);
      toast({
        title: "Error",
        description: "Failed to update user",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteUser = async (id: string): Promise<boolean> => {
    try {
      const response = await usersService.deleteUser(id);

      if (!response.success) {
        console.error('Error deleting user:', response.error);
        toast({
          title: "Error",
          description: response.error || "Failed to delete user",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: "User deleted successfully",
      });

      // Refresh users list
      await fetchUsers();
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    users,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
  };
};
