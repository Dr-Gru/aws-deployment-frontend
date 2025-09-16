import { apiClient, ApiResponse } from '@/lib/api';

export interface CommissionSetting {
  id: string;
  role: 'vendor' | 'retailer' | 'manufacturer';
  commissionRate: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface CommissionTransaction {
  id: string;
  businessUserId: string;
  businessRole: 'vendor' | 'retailer' | 'manufacturer';
  transactionType: string;
  transactionId: string;
  transactionAmount: number;
  commissionRate: number;
  commissionAmount: number;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'cancelled';
  paymentMethodId?: string;
  stripePaymentIntentId?: string;
  processedAt?: string;
  createdAt: string;
  metadata?: any;
  businessUser?: {
    id: string;
    fullName: string;
    email: string;
    businessName?: string;
  };
}

export interface CommissionStats {
  totalTransactions: number;
  totalCommissionAmount: number;
  paidTransactions: number;
  pendingTransactions: number;
  paidCommissionAmount: number;
  pendingCommissionAmount: number;
}

export interface CommissionCalculation {
  commissionRate: number;
  commissionAmount: number;
}

class CommissionService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all commission settings
  async getCommissionSettings(): Promise<ApiResponse<CommissionSetting[]>> {
    return apiClient.get<CommissionSetting[]>('/commission/settings');
  }

  // Get commission setting by role
  async getCommissionSettingByRole(role: string): Promise<ApiResponse<CommissionSetting>> {
    return apiClient.get<CommissionSetting>(`/commission/settings/${role}`);
  }

  // Update commission setting (admin only)
  async updateCommissionSetting(
    role: string,
    commissionRate: number,
    isActive: boolean = true
  ): Promise<ApiResponse<CommissionSetting>> {
    this.ensureAuthenticated();
    return apiClient.put<CommissionSetting>(`/commission/settings/${role}`, {
      commissionRate,
      isActive,
    });
  }

  // Get commission transactions
  async getCommissionTransactions(
    page: number = 1,
    limit: number = 10,
    role?: string,
    status?: string,
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<{
    transactions: CommissionTransaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (role) params.append('role', role);
    if (status) params.append('status', status);
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get(`/commission/transactions?${params.toString()}`);
  }

  // Create commission transaction
  async createCommissionTransaction(data: {
    businessUserId: string;
    businessRole: string;
    transactionType: string;
    transactionId: string;
    transactionAmount: number;
    commissionAmount: number;
    commissionRate: number;
    paymentStatus: string;
    paymentMethodId?: string;
    stripePaymentIntentId?: string;
    metadata?: any;
  }): Promise<ApiResponse<CommissionTransaction>> {
    this.ensureAuthenticated();
    return apiClient.post<CommissionTransaction>('/commission/transactions', data);
  }

  // Update commission transaction status
  async updateCommissionTransactionStatus(
    id: string,
    paymentStatus: string
  ): Promise<ApiResponse<CommissionTransaction>> {
    this.ensureAuthenticated();
    return apiClient.put<CommissionTransaction>(`/commission/transactions/${id}/status`, {
      paymentStatus,
    });
  }

  // Get commission statistics
  async getCommissionStats(
    role?: string,
    dateFrom?: string,
    dateTo?: string
  ): Promise<ApiResponse<CommissionStats>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    if (role) params.append('role', role);
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);
    
    return apiClient.get<CommissionStats>(`/commission/stats/overview?${params.toString()}`);
  }

  // Get user's commission transactions
  async getUserCommissionTransactions(
    page: number = 1,
    limit: number = 10
  ): Promise<ApiResponse<{
    transactions: CommissionTransaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    this.ensureAuthenticated();
    
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    return apiClient.get(`/commission/my/transactions?${params.toString()}`);
  }

  // Get user's commission statistics
  async getUserCommissionStats(): Promise<ApiResponse<CommissionStats>> {
    this.ensureAuthenticated();
    return apiClient.get<CommissionStats>('/commission/my/stats');
  }

  // Calculate commission for a transaction
  async calculateCommission(
    transactionAmount: number,
    role: string
  ): Promise<ApiResponse<CommissionCalculation>> {
    this.ensureAuthenticated();
    return apiClient.post<CommissionCalculation>('/commission/calculate', {
      transactionAmount,
      role,
    });
  }
}

// Export a singleton instance
export const commissionService = new CommissionService();
export default commissionService;
