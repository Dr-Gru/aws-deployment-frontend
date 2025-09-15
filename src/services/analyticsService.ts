import { apiClient, ApiResponse } from '@/lib/api';

export interface OrderAnalytics {
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  byStatus: Array<{ status: string; _count: { status: number } }>;
  byMonth: any[];
}

export interface RevenueAnalytics {
  total: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  byMonth: any[];
  averageOrderValue: number;
}

export interface ProductAnalytics {
  total: number;
  active: number;
  lowStock: number;
  outOfStock: number;
  byCategory: Array<{ categoryId: string; _count: { categoryId: number } }>;
  topSelling: any[];
}

export interface ServiceAnalytics {
  total: number;
  active: number;
  byCategory: Array<{ categoryId: string; _count: { categoryId: number } }>;
  topRated: any[];
}

export interface UserAnalytics {
  total: number;
  newToday: number;
  newThisWeek: number;
  newThisMonth: number;
  byRole: Array<{ role: string; _count: { role: number } }>;
  active: number;
}

export interface PaymentAnalytics {
  totalTransactions: number;
  successful: number;
  failed: number;
  totalAmount: number;
  todayAmount: number;
  weekAmount: number;
  monthAmount: number;
}

export interface TicketAnalytics {
  total: number;
  open: number;
  closed: number;
  byPriority: Array<{ priority: string; _count: { priority: number } }>;
  byStatus: Array<{ status: string; _count: { status: number } }>;
}

export interface ReviewAnalytics {
  total: number;
  averageRating: number;
  byRating: Array<{ rating: number; _count: { rating: number } }>;
  recent: Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    profile: {
      id: string;
      fullName: string;
      businessName?: string;
    };
  }>;
}

export interface LiveShoppingAnalytics {
  totalSessions: number;
  live: number;
  scheduled: number;
  ended: number;
  totalMessages: number;
  totalParticipants: number;
}

export interface ManufacturerOrderAnalytics {
  total: number;
  pending: number;
  confirmed: number;
  shipped: number;
  delivered: number;
  totalRevenue: number;
}

export interface OnboardingAnalytics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  byRole: Array<{ role: string; _count: { role: number } }>;
}

export interface DashboardAnalytics {
  orders: OrderAnalytics;
  revenue: RevenueAnalytics;
  products: ProductAnalytics;
  services: ServiceAnalytics;
  users: UserAnalytics;
  payments: PaymentAnalytics;
  tickets: TicketAnalytics;
  reviews: ReviewAnalytics;
  liveShopping: LiveShoppingAnalytics;
  manufacturerOrders: ManufacturerOrderAnalytics;
  onboarding: OnboardingAnalytics;
  summary: {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    totalProducts: number;
    totalServices: number;
    totalTickets: number;
    totalReviews: number;
    totalLiveSessions: number;
    totalManufacturerOrders: number;
    totalOnboardingSubmissions: number;
  };
}

class AnalyticsService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get comprehensive dashboard analytics
  async getDashboardAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<DashboardAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<DashboardAnalytics>(`/analytics/dashboard?${params.toString()}`);
  }

  // Get order analytics
  async getOrderAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<OrderAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<OrderAnalytics>(`/analytics/orders?${params.toString()}`);
  }

  // Get revenue analytics
  async getRevenueAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<RevenueAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<RevenueAnalytics>(`/analytics/revenue?${params.toString()}`);
  }

  // Get product analytics
  async getProductAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<ProductAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<ProductAnalytics>(`/analytics/products?${params.toString()}`);
  }

  // Get service analytics
  async getServiceAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<ServiceAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<ServiceAnalytics>(`/analytics/services?${params.toString()}`);
  }

  // Get user analytics
  async getUserAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<UserAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<UserAnalytics>(`/analytics/users?${params.toString()}`);
  }

  // Get payment analytics
  async getPaymentAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<PaymentAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<PaymentAnalytics>(`/analytics/payments?${params.toString()}`);
  }

  // Get ticket analytics
  async getTicketAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<TicketAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<TicketAnalytics>(`/analytics/tickets?${params.toString()}`);
  }

  // Get review analytics
  async getReviewAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<ReviewAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<ReviewAnalytics>(`/analytics/reviews?${params.toString()}`);
  }

  // Get live shopping analytics
  async getLiveShoppingAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<LiveShoppingAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<LiveShoppingAnalytics>(`/analytics/live-shopping?${params.toString()}`);
  }

  // Get manufacturer order analytics
  async getManufacturerOrderAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<ManufacturerOrderAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<ManufacturerOrderAnalytics>(`/analytics/manufacturer-orders?${params.toString()}`);
  }

  // Get onboarding analytics
  async getOnboardingAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<OnboardingAnalytics>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<OnboardingAnalytics>(`/analytics/onboarding?${params.toString()}`);
  }

  // Get summary analytics
  async getSummaryAnalytics(
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<DashboardAnalytics['summary']>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<DashboardAnalytics['summary']>(`/analytics/summary?${params.toString()}`);
  }
}

// Export a singleton instance
export const analyticsService = new AnalyticsService();
export default analyticsService;
