import { apiClient, ApiResponse } from '@/lib/api';

export interface ManufacturerOrder {
  id: string;
  retailerId: string;
  manufacturerId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  discount: number;
  discountAmount: number;
  tax: number;
  taxAmount: number;
  shippingCost: number;
  totalAmount: number;
  currency: string;
  notes?: string;
  shippingAddress?: string;
  billingAddress?: string;
  paymentTerms?: string;
  requestedDeliveryDate?: string;
  estimatedDelivery?: string;
  actualDelivery?: string;
  trackingNumber?: string;
  shippingCarrier?: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  metadata?: any;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  retailer?: {
    id: string;
    fullName: string;
    businessName?: string;
    email: string;
    phone?: string;
    address?: string;
  };
  manufacturer?: {
    id: string;
    fullName: string;
    businessName?: string;
    email: string;
    phone?: string;
    address?: string;
  };
  product?: {
    id: string;
    name: string;
    description?: string;
    price: number;
    currency: string;
    imageUrl?: string;
    stockQuantity: number;
    sku?: string;
    category?: string;
  };
}

export interface CreateManufacturerOrderData {
  manufacturerId: string;
  productId: string;
  quantity: number;
  notes?: string;
  shippingAddress?: string;
  billingAddress?: string;
  paymentTerms?: string;
  requestedDeliveryDate?: string;
  metadata?: any;
  tags?: string[];
  discount?: number;
  tax?: number;
  shippingCost?: number;
}

export interface UpdateManufacturerOrderData {
  quantity?: number;
  unitPrice?: number;
  notes?: string;
  status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress?: string;
  billingAddress?: string;
  paymentTerms?: string;
  requestedDeliveryDate?: string;
  metadata?: any;
  tags?: string[];
  discount?: number;
  tax?: number;
  shippingCost?: number;
  trackingNumber?: string;
  shippingCarrier?: string;
  estimatedDelivery?: string;
  actualDelivery?: string;
}

export interface ManufacturerOrderStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
}

class ManufacturerOrdersService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all manufacturer orders with filtering and pagination
  async getAllOrders(
    page: number = 1,
    limit: number = 10,
    status?: string,
    manufacturerId?: string,
    retailerId?: string
  ): Promise<ApiResponse<{
    orders: ManufacturerOrder[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (status) params.append('status', status);
    if (manufacturerId) params.append('manufacturerId', manufacturerId);
    if (retailerId) params.append('retailerId', retailerId);
    
    return apiClient.get(`/manufacturer-orders?${params.toString()}`);
  }

  // Get order by ID
  async getOrderById(id: string): Promise<ApiResponse<ManufacturerOrder>> {
    return apiClient.get<ManufacturerOrder>(`/manufacturer-orders/${id}`);
  }

  // Create new manufacturer order (retailer places order with manufacturer)
  async createOrder(orderData: CreateManufacturerOrderData): Promise<ApiResponse<ManufacturerOrder>> {
    this.ensureAuthenticated();
    return apiClient.post<ManufacturerOrder>('/manufacturer-orders', orderData);
  }

  // Update manufacturer order
  async updateOrder(id: string, updates: UpdateManufacturerOrderData): Promise<ApiResponse<ManufacturerOrder>> {
    this.ensureAuthenticated();
    return apiClient.put<ManufacturerOrder>(`/manufacturer-orders/${id}`, updates);
  }

  // Cancel manufacturer order
  async cancelOrder(id: string, reason?: string): Promise<ApiResponse<ManufacturerOrder>> {
    this.ensureAuthenticated();
    return apiClient.put<ManufacturerOrder>(`/manufacturer-orders/${id}/cancel`, { reason });
  }

  // Get manufacturer's orders (orders received from retailers)
  async getManufacturerOrders(
    manufacturerId: string,
    page: number = 1,
    limit: number = 10,
    status?: string
  ): Promise<ApiResponse<{
    orders: ManufacturerOrder[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (status) params.append('status', status);
    
    return apiClient.get(`/manufacturer-orders/manufacturer/${manufacturerId}?${params.toString()}`);
  }

  // Get retailer's orders (orders placed with manufacturers)
  async getRetailerOrders(
    retailerId: string,
    page: number = 1,
    limit: number = 10,
    status?: string
  ): Promise<ApiResponse<{
    orders: ManufacturerOrder[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (status) params.append('status', status);
    
    return apiClient.get(`/manufacturer-orders/retailer/${retailerId}?${params.toString()}`);
  }

  // Get user's orders (manufacturer or retailer)
  async getMyOrders(page: number = 1, limit: number = 10, status?: string): Promise<ApiResponse<{
    orders: ManufacturerOrder[];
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
    if (status) params.append('status', status);
    
    return apiClient.get(`/manufacturer-orders/my/orders?${params.toString()}`);
  }

  // Get manufacturer order statistics
  async getManufacturerOrderStats(): Promise<ApiResponse<ManufacturerOrderStats>> {
    this.ensureAuthenticated();
    return apiClient.get<ManufacturerOrderStats>('/manufacturer-orders/stats/overview');
  }

  // Search manufacturer orders
  async searchOrders(query: string): Promise<ApiResponse<ManufacturerOrder[]>> {
    this.ensureAuthenticated();
    return apiClient.get<ManufacturerOrder[]>(`/manufacturer-orders/search/query?q=${encodeURIComponent(query)}`);
  }
}

// Export a singleton instance
export const manufacturerOrdersService = new ManufacturerOrdersService();
export default manufacturerOrdersService;


