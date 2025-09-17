import { apiClient, ApiResponse } from '@/lib/api';

// Types for User data structures
export interface User {
  id: string;
  email: string;
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  role: string;
  businessName?: string;
  businessDescription?: string;
  businessAddress?: string;
  businessPhone?: string;
  isVerified: boolean;
  isSuspended: boolean;
  onboardingStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  email: string;
  fullName?: string;
  phone?: string;
  role?: string;
  businessName?: string;
  businessDescription?: string;
  businessAddress?: string;
  businessPhone?: string;
}

class UsersService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Create new user
  async createUser(userData: CreateUserData): Promise<ApiResponse<User>> {
    this.ensureAuthenticated();
    return apiClient.post<User>('/users', userData);
  }

  // Get all users
  async getAllUsers(): Promise<ApiResponse<User[]>> {
    this.ensureAuthenticated();
    return apiClient.get<User[]>('/users');
  }

  // Get user by ID
  async getUserById(id: string): Promise<ApiResponse<User>> {
    this.ensureAuthenticated();
    return apiClient.get<User>(`/users/${id}`);
  }

  // Update user
  async updateUser(id: string, updates: Partial<CreateUserData>): Promise<ApiResponse<User>> {
    this.ensureAuthenticated();
    return apiClient.patch<User>(`/users/${id}`, updates);
  }

  // Delete user
  async deleteUser(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/users/${id}`);
  }
}

export const usersService = new UsersService();
