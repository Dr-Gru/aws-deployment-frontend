import { apiClient, ApiResponse } from '@/lib/api';
import type {
  OnboardingRequirement,
  OnboardingSubmission,
  OnboardingReview
} from '@/types';

export interface CreateRequirementData {
  role: 'client' | 'vendor' | 'retailer' | 'admin' | 'manufacturer';
  label: string;
  fieldType: 'text' | 'textarea' | 'select' | 'file' | 'email' | 'phone' | 'url' | 'rich_text';
  isMandatory: boolean;
  description?: string;
  placeholder?: string;
  selectOptions?: string[];
  position: number;
  isActive: boolean;
}

export interface UpdateRequirementData {
  label?: string;
  fieldType?: 'text' | 'textarea' | 'select' | 'file' | 'email' | 'phone' | 'url' | 'rich_text';
  isMandatory?: boolean;
  description?: string;
  placeholder?: string;
  selectOptions?: string[];
  position?: number;
  isActive?: boolean;
}

export interface SubmitRequirementData {
  requirementId: string;
  value?: string;
  fileUrl?: string;
}

export interface BulkSubmitData {
  submissions: SubmitRequirementData[];
}

export interface ReviewSubmissionData {
  userId: string;
  status: 'approved' | 'rejected' | 'revision_requested';
  notes?: string;
  rejectionReason?: string;
}

export interface OnboardingStats {
  totalUsers: number;
  pendingUsers: number;
  submittedUsers: number;
  approvedUsers: number;
  rejectedUsers: number;
  revisionRequestedUsers: number;
  inProgressUsers: number;
}

class OnboardingService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Requirements Management
  async createRequirement(data: CreateRequirementData): Promise<ApiResponse<OnboardingRequirement>> {
    return apiClient.post<OnboardingRequirement>('/onboarding/requirements', data);
  }

  async getAllRequirements(): Promise<ApiResponse<OnboardingRequirement[]>> {
    return apiClient.get<OnboardingRequirement[]>('/onboarding/requirements');
  }

  async getRequirementsByRole(role: string): Promise<ApiResponse<OnboardingRequirement[]>> {
    return apiClient.get<OnboardingRequirement[]>(`/onboarding/requirements/role/${role}`);
  }

  async getRequirementById(id: string): Promise<ApiResponse<OnboardingRequirement>> {
    return apiClient.get<OnboardingRequirement>(`/onboarding/requirements/${id}`);
  }

  async updateRequirement(id: string, data: UpdateRequirementData): Promise<ApiResponse<OnboardingRequirement>> {
    return apiClient.put<OnboardingRequirement>(`/onboarding/requirements/${id}`, data);
  }

  async deleteRequirement(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/onboarding/requirements/${id}`);
  }

  // Submissions Management
  async submitRequirement(data: SubmitRequirementData): Promise<ApiResponse<OnboardingSubmission>> {
    this.ensureAuthenticated();
    console.log('🔐 Submitting requirement with auth token:', localStorage.getItem('auth_token'));
    return apiClient.post<OnboardingSubmission>('/onboarding/submissions', data);
  }

  async bulkSubmitRequirements(data: BulkSubmitData): Promise<ApiResponse<OnboardingSubmission[]>> {
    this.ensureAuthenticated();
    console.log('🔐 Bulk submitting requirements with auth token:', localStorage.getItem('auth_token'));
    return apiClient.post<OnboardingSubmission[]>('/onboarding/submissions/bulk', data);
  }

  async getMySubmissions(): Promise<ApiResponse<OnboardingSubmission[]>> {
    this.ensureAuthenticated();
    return apiClient.get<OnboardingSubmission[]>('/onboarding/submissions/my');
  }

  async getMyIncompleteSubmissions(): Promise<ApiResponse<OnboardingSubmission[]>> {
    this.ensureAuthenticated();
    return apiClient.get<OnboardingSubmission[]>('/onboarding/submissions/my/incomplete');
  }

  async getSubmissionById(id: string): Promise<ApiResponse<OnboardingSubmission>> {
    return apiClient.get<OnboardingSubmission>(`/onboarding/submissions/${id}`);
  }

  async getUserSubmissions(userId: string): Promise<ApiResponse<OnboardingSubmission[]>> {
    return apiClient.get<OnboardingSubmission[]>(`/onboarding/submissions/user/${userId}`);
  }

  // Reviews Management
  async createReview(data: ReviewSubmissionData): Promise<ApiResponse<OnboardingReview>> {
    this.ensureAuthenticated();
    return apiClient.post<OnboardingReview>('/onboarding/reviews', data);
  }

  async getMyReviews(): Promise<ApiResponse<OnboardingReview[]>> {
    this.ensureAuthenticated();
    return apiClient.get<OnboardingReview[]>('/onboarding/reviews/my');
  }

  async getAllReviews(): Promise<ApiResponse<OnboardingReview[]>> {
    return apiClient.get<OnboardingReview[]>('/onboarding/reviews');
  }

  async getReviewById(id: string): Promise<ApiResponse<OnboardingReview>> {
    return apiClient.get<OnboardingReview>(`/onboarding/reviews/${id}`);
  }

  // Status Management
  async updateUserOnboardingStatus(
    userId: string,
    status: 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested' | 'in_progress',
    notes?: string,
    rejectionReason?: string
  ): Promise<ApiResponse<void>> {
    return apiClient.put<void>(`/onboarding/status/${userId}`, {
      status,
      notes,
      rejectionReason
    });
  }

  // Dashboard and Analytics
  async getOnboardingStats(): Promise<ApiResponse<OnboardingStats>> {
    return apiClient.get<OnboardingStats>('/onboarding/stats');
  }

  async getUsersByOnboardingStatus(
    status: 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested' | 'in_progress'
  ): Promise<ApiResponse<any[]>> {
    return apiClient.get<any[]>(`/onboarding/users/status/${status}`);
  }

  // Public endpoints
  async getPublicRequirementsByRole(role: string): Promise<ApiResponse<OnboardingRequirement[]>> {
    return apiClient.get<OnboardingRequirement[]>(`/onboarding/requirements/public/${role}`);
  }

  // File upload helper (using existing API client upload method)
  async uploadFile(file: File, folder: string = 'onboarding'): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await apiClient.uploadFile('/upload', formData);
    
    if (!response.success || !response.data) {
      throw new Error(response.error || 'File upload failed');
    }

    return response.data.url;
  }
}

export const onboardingService = new OnboardingService();
