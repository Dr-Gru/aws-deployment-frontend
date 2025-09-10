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

// Dashboard Types
export interface AdminStats {
  totalUsers: number;
  activeVendors: number;
  activeRetailers: number;
  activeManufacturers: number;
  totalRevenue: number;
  todayRevenue: number;
  pendingVerifications: number;
  totalOrders: number;
  totalProducts: number;
  totalServices: number;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalServices: number;
  activeServices: number;
  monthServicesCompletedRate: number;
  monthServices: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  monthRevenue: number;
  weekRevenue: number;
  monthSales: number;
  weekSales: number;
  totalCustomers: number;
  newCustomers: number;
  restockRequests?: number;
  pendingRestockRequests?: number;
}

export interface VendorService {
  id: string;
  vendorId: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
}

export interface VendorBooking {
  id: string;
  clientId: string;
  vendorId: string;
  serviceId: string;
  appointmentDate: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  totalAmount: number;
  currency: string;
  createdAt: string;
  clientName?: string;
  serviceName?: string;
}

export interface VendorTransaction {
  id: string;
  vendorId: string;
  bookingId?: string;
  orderId?: string;
  amount: number;
  commissionAmount: number;
  netAmount: number;
  status: 'pending' | 'escrow' | 'released' | 'refunded';
  transactionType: 'service' | 'order';
  currency: string;
  createdAt: string;
}

export interface VendorEarnings {
  totalGross: number;
  totalCommission: number;
  netAvailable: number;
  inEscrow: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt?: string;
  product?: {
    name: string;
    imageUrl?: string;
    retailerId: string;
  };
  order?: {
    createdAt: string;
    clientId: string;
  };
}

export interface ServiceAppointment {
  id: string;
  orderId: string;
  serviceId: string;
  vendorId: string;
  staffId?: string;
  appointmentDate: string;
  durationMinutes: number;
  servicePrice: number;
  currency: string;
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  order?: {
    createdAt: string;
    clientId: string;
  };
  service?: {
    id: string;
    name: string;
    price: number;
  };
}

export interface Order {
  id: string;
  userId: string | null;
  retailerId?: string;
  vendorId?: string;
  status: string;
  totalAmount: number;
  currency: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: unknown;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  orderItems?: OrderItem[];
}

// API Response types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string | null;
  success: boolean;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'vendor' | 'retailer' | 'manufacturer' | 'client';
  onboardingStatus: 'pending' | 'approved' | 'rejected';
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  retailerId?: string;
  manufacturerId?: string;
  category?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  vendorId: string;
  category?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}