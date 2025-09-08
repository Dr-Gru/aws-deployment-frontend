// Export all services from this file for easier imports
export { authService, AuthService } from './authService';
export { onboardingService } from './onboardingService';
export { dashboardService, DashboardService } from './dashboardService';
export { userService, UserService } from './userService';
export { productsService, ProductsService } from './productsService';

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

// Export user service types
export type {
  User,
  CreateUserDto,
  UpdateProfileDto,
  SuspendUserDto,
  UpdateOnboardingStatusDto,
  UpdatePaymentDetailsDto
} from './userService';

// Export products service types
export type {
  Product,
  CreateProductData,
  UpdateProductData,
  UpdateStockDto,
  UpdateQcStatusDto,
  ManufacturerProduct,
  ProductCategory,
  BulkPriceUpdate
} from './productsService';

export { 
  BUSINESS_ROLES,
  isBusinessRole,
  isAdminRole,
  isClientRole
} from '@/types';

// Export API client for direct use if needed
export { apiClient, ApiClient } from '@/lib/api';
export type { ApiResponse, ApiError } from '@/lib/api';
