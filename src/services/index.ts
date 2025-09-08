// Export all services from this file for easier imports
export { authService, AuthService } from './authService';
export { onboardingService } from './onboardingService';

// Export types from centralized types file
export type { 
  UserProfile, 
  SignUpData, 
  SignInData, 
  AuthResponse, 
  ProfileUpdateData,
  UserRole,
  BusinessRole,
  OnboardingStatus,
  OnboardingRequirement,
  OnboardingSubmission,
  OnboardingReview
} from '@/types';

export { 
  BUSINESS_ROLES,
  isBusinessRole,
  isAdminRole,
  isClientRole
} from '@/types';

// Export API client for direct use if needed
export { apiClient, ApiClient } from '@/lib/api';
export type { ApiResponse, ApiError } from '@/lib/api';
