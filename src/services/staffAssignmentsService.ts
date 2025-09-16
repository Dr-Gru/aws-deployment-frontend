import { apiClient, ApiResponse } from '@/lib/api';

// Types for Staff Assignment data structures
export interface StaffAssignment {
  id: string;
  userId: string;
  role: string;
  permissions: {
    manage_users?: boolean;
    manage_products?: boolean;
    manage_orders?: boolean;
    manage_tickets?: boolean;
    view_analytics?: boolean;
    manage_payments?: boolean;
    manage_settings?: boolean;
  };
  isActive: boolean;
  assignedBy: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface CreateStaffAssignmentData {
  userId: string;
  role: 'support' | 'business_dev';
  permissions: {
    manage_users?: boolean;
    manage_products?: boolean;
    manage_orders?: boolean;
    manage_tickets?: boolean;
    view_analytics?: boolean;
    manage_payments?: boolean;
    manage_settings?: boolean;
  };
  isActive?: boolean;
}

export interface UpdateStaffAssignmentData {
  role?: 'support' | 'business_dev';
  permissions?: {
    manage_users?: boolean;
    manage_products?: boolean;
    manage_orders?: boolean;
    manage_tickets?: boolean;
    view_analytics?: boolean;
    manage_payments?: boolean;
    manage_settings?: boolean;
  };
  isActive?: boolean;
}

class StaffAssignmentsService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Create new staff assignment
  async createStaffAssignment(assignmentData: CreateStaffAssignmentData): Promise<ApiResponse<StaffAssignment>> {
    this.ensureAuthenticated();
    return apiClient.post<StaffAssignment>('/staff-assignments', assignmentData);
  }

  // Get all staff assignments
  async getAllStaffAssignments(): Promise<ApiResponse<StaffAssignment[]>> {
    this.ensureAuthenticated();
    return apiClient.get<StaffAssignment[]>('/staff-assignments');
  }

  // Get active staff assignments
  async getActiveStaffAssignments(): Promise<ApiResponse<StaffAssignment[]>> {
    this.ensureAuthenticated();
    return apiClient.get<StaffAssignment[]>('/staff-assignments/active');
  }

  // Get staff assignment by ID
  async getStaffAssignmentById(id: string): Promise<ApiResponse<StaffAssignment>> {
    this.ensureAuthenticated();
    return apiClient.get<StaffAssignment>(`/staff-assignments/${id}`);
  }

  // Update staff assignment
  async updateStaffAssignment(id: string, updates: UpdateStaffAssignmentData): Promise<ApiResponse<StaffAssignment>> {
    this.ensureAuthenticated();
    return apiClient.patch<StaffAssignment>(`/staff-assignments/${id}`, updates);
  }

  // Delete staff assignment
  async deleteStaffAssignment(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/staff-assignments/${id}`);
  }
}

export const staffAssignmentsService = new StaffAssignmentsService();
