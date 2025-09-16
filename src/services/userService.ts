import { apiClient, ApiResponse } from '@/lib/api';
import { UserProfile, UserRole } from '@/types';

// Extended user interface for admin operations
export interface User extends UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  onboardingStatus: 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested' | 'in_progress';
  isVerified: boolean;
  isSuspended?: boolean;
  suspensionReason?: string;
  suspendedAt?: string;
  suspendedBy?: string;
  businessName?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessDescription?: string;
  avatarUrl?: string;
  paymentAccountDetails?: any;
  paymentAccountType?: string;
  paymentVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

// DTOs for API requests
export interface CreateUserDto {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  businessName?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessDescription?: string;
}

export interface UpdateProfileDto {
  fullName?: string;
  businessName?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessDescription?: string;
  avatarUrl?: string;
}

export interface SuspendUserDto {
  reason: string;
}

export interface UpdateOnboardingStatusDto {
  status: 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested' | 'in_progress';
}

export interface UpdatePaymentDetailsDto {
  paymentAccountDetails: any;
  paymentAccountType: string;
}

// User Service Class
export class UserService {
  private baseUrl = '';

  constructor() {
   // this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://stg.urembohub.com/api';
  //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://urembo.miniroot.co.ke/api';
  }

  // Get current user profile
  async getProfile(): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.get<User>('/users/profile');
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch profile',
        data: null,
      };
    }
  }

  // Update current user profile
  async updateProfile(updateData: UpdateProfileDto): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.put<User>('/users/profile', updateData);
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update profile',
        data: null,
      };
    }
  }

  // Get all users (admin only)
  async getAllUsers(role?: UserRole): Promise<ApiResponse<User[]>> {
    try {
      const params = role ? { role } : {};
      const response = await apiClient.get<User[]>('/users', { params });
      return {
        success: response.success,
        data: response.data as unknown as User[] || [],
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users',
        data: null,
      };
    }
  }

  // Get unverified users
  async getUnverifiedUsers(limit?: number): Promise<ApiResponse<User[]>> {
    try {
      const params = limit ? { limit: limit.toString() } : {};
      const response = await apiClient.get<User[]>('/users/unverified', { params });
      return {
        success: response.success,
        data: response.data as unknown as User[] || [],
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch unverified users',
        data: null,
      };
    }
  }

  // Get suspended users
  async getSuspendedUsers(): Promise<ApiResponse<User[]>> {
    try {
      const response = await apiClient.get<User[]>('/users/suspended');
      return {
        success: response.success,
        data: response.data as unknown as User[] || [],
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch suspended users',
        data: null,
      };
    }
  }

  // Get users by role
  async getUsersByRole(role: UserRole): Promise<ApiResponse<User[]>> {
    try {
      const response = await apiClient.get<User[]>(`/users/role/${role}`);
      return {
        success: response.success,
        data: response.data as unknown as User[] || [],
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users by role',
        data: null,
      };
    }
  }

  // Get users by onboarding status
  async getUsersByOnboardingStatus(status: string): Promise<ApiResponse<User[]>> {
    try {
      const response = await apiClient.get<User[]>(`/users/onboarding/${status}`);
      return {
        success: response.success,
        data: response.data as unknown as User[] || [],
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users by onboarding status',
        data: null,
      };
    }
  }

  // Get user by ID
  async getUserById(id: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.get<User>(`/users/${id}`);
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user',
        data: null,
      };
    }
  }

  // Verify user
  async verifyUser(id: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.patch<User>(`/users/${id}/verify`);
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify user',
        data: null,
      };
    }
  }

  // Delete user
  async deleteUser(id: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.delete(`/users/${id}`);
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete user',
        data: null,
      };
    }
  }

  // Create user (admin only)
  async createUser(createData: CreateUserDto): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.post<User>('/users', createData);
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create user',
        data: null,
      };
    }
  }

  // Suspend user
  async suspendUser(id: string, reason: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.patch<User>(`/users/${id}/suspend`, { reason });
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to suspend user',
        data: null,
      };
    }
  }

  // Unsuspend user
  async unsuspendUser(id: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.patch<User>(`/users/${id}/unsuspend`);
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to unsuspend user',
        data: null,
      };
    }
  }

  // Update onboarding status
  async updateOnboardingStatus(id: string, status: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.patch<User>(`/users/${id}/onboarding-status`, { status });
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update onboarding status',
        data: null,
      };
    }
  }

  // Update payment details
  async updatePaymentDetails(id: string, paymentAccountDetails: any, paymentAccountType: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.put<User>(`/users/${id}/payment-details`, {
        paymentAccountDetails,
        paymentAccountType,
      });
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update payment details',
        data: null,
      };
    }
  }

  // Verify payment details
  async verifyPaymentDetails(id: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.patch<User>(`/users/${id}/verify-payment`);
      return {
        success: response.success,
        data: response.data || null,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify payment details',
        data: null,
      };
    }
  }

  // Utility methods for common operations

  // Approve user onboarding
  async approveUser(id: string): Promise<ApiResponse<User>> {
    return this.updateOnboardingStatus(id, 'approved');
  }

  // Reject user onboarding
  async rejectUser(id: string): Promise<ApiResponse<User>> {
    return this.updateOnboardingStatus(id, 'rejected');
  }

  // Request revision for user onboarding
  async requestRevision(id: string): Promise<ApiResponse<User>> {
    return this.updateOnboardingStatus(id, 'revision_requested');
  }

  // Get pending users (alias for getUnverifiedUsers)
  async getPendingUsers(limit?: number): Promise<ApiResponse<User[]>> {
    return this.getUnverifiedUsers(limit);
  }

  // Search users by name or email
  async searchUsers(query: string, role?: UserRole): Promise<ApiResponse<User[]>> {
    try {
      // This would need to be implemented in the backend
      // For now, we'll get all users and filter on the frontend
      const response = await this.getAllUsers(role);
      if (response.success && response.data) {
        const filteredUsers = response.data.filter(user => 
          user.fullName.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase())
        );
        return {
          success: true,
          data: filteredUsers,
          error: null,
        };
      }
      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search users',
        data: null,
      };
    }
  }

  // Get user statistics
  async getUserStats(): Promise<ApiResponse<{
    totalUsers: number;
    verifiedUsers: number;
    pendingUsers: number;
    suspendedUsers: number;
    usersByRole: Record<UserRole, number>;
  }>> {
    try {
      const [allUsersResponse, unverifiedResponse, suspendedResponse] = await Promise.all([
        this.getAllUsers(),
        this.getUnverifiedUsers(),
        this.getSuspendedUsers(),
      ]);

      if (!allUsersResponse.success || !allUsersResponse.data) {
        throw new Error('Failed to fetch user statistics');
      }

      const allUsers = allUsersResponse.data;
      const unverifiedUsers = unverifiedResponse.data || [];
      const suspendedUsers = suspendedResponse.data || [];

      const stats = {
        totalUsers: allUsers.length,
        verifiedUsers: allUsers.filter(user => user.isVerified).length,
        pendingUsers: unverifiedUsers.length,
        suspendedUsers: suspendedUsers.length,
        usersByRole: {
          admin: allUsers.filter(user => user.role === 'admin').length,
          vendor: allUsers.filter(user => user.role === 'vendor').length,
          retailer: allUsers.filter(user => user.role === 'retailer').length,
          manufacturer: allUsers.filter(user => user.role === 'manufacturer').length,
          client: allUsers.filter(user => user.role === 'client').length,
        },
      };

      return {
        success: true,
        data: stats,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user statistics',
        data: null,
      };
    }
  }
}

// Export singleton instance
export const userService = new UserService();
