// User and Authentication Types

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'client' | 'vendor' | 'retailer' | 'manufacturer' | 'admin';
  onboardingStatus: 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested' | 'in_progress';
  isVerified: boolean;
  businessName?: string;
  businessPhone?: string;
  businessAddress?: string;
  businessDescription?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
  role: 'client' | 'vendor' | 'retailer' | 'manufacturer';
  businessName?: string;
  businessPhone?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserProfile;
  access_token: string;
  refreshToken?: string;
}

export interface ProfileUpdateData {
  fullName?: string;
  businessName?: string;
  businessPhone?: string;
  role?: string;
}

// User Role Types
export type UserRole = 'client' | 'vendor' | 'retailer' | 'manufacturer' | 'admin';

export type BusinessRole = 'vendor' | 'retailer' | 'manufacturer';

export type OnboardingStatus = 'pending' | 'submitted' | 'approved' | 'rejected' | 'revision_requested' | 'in_progress';

// Utility types
export const BUSINESS_ROLES: BusinessRole[] = ['vendor', 'retailer', 'manufacturer'];

export const isBusinessRole = (role: UserRole): role is BusinessRole => {
  return BUSINESS_ROLES.includes(role as BusinessRole);
};

export const isAdminRole = (role: UserRole): boolean => {
  return role === 'admin';
};

export const isClientRole = (role: UserRole): boolean => {
  return role === 'client';
};

// Onboarding Types
export interface OnboardingRequirement {
  id: string;
  role: 'client' | 'vendor' | 'retailer' | 'admin' | 'manufacturer';
  label: string;
  fieldType: 'text' | 'textarea' | 'select' | 'file' | 'email' | 'phone' | 'url' | 'rich_text';
  isMandatory: boolean;
  description?: string;
  placeholder?: string;
  selectOptions?: string[];
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingSubmission {
  id: string;
  userId: string;
  requirementId: string;
  value?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingReview {
  id: string;
  userId: string;
  adminId: string;
  status: 'approved' | 'rejected' | 'revision_requested';
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}
