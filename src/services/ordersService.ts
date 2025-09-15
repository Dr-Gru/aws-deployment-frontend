import { apiClient } from '@/lib/api';

// Order interfaces based on schema
export interface Order {
  id: string;
  userId?: string;
  clientId?: string;
  vendorId?: string;
  retailerId?: string;
  manufacturerId?: string;
  serviceId?: string;
  serviceType?: string;
  totalAmount: number;
  currency: string;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded' | 'disputed';
  statusEnhanced?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded' | 'disputed';
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: unknown;
  notes?: string;
  escrowAmount?: number;
  escrowStatus?: string;
  commissionAmount?: number;
  commissionRate?: number;
  confirmedAt?: string;
  completedAt?: string;
  completionConfirmedAt?: string;
  disputedAt?: string;
  autoReleaseAt?: string;
  createdAt: string;
  updatedAt: string;
  orderItems?: OrderItem[];
  user?: {
    id: string;
    email: string;
    fullName: string;
    businessName?: string;
  };
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency?: string;
  title?: string;
  type?: string;
  refId?: string;
  subtotal?: number;
  createdAt: string;
  updatedAt: string;
  product?: {
    id: string;
    name: string;
    imageUrl?: string;
    retailerId?: string;
    manufacturerId?: string;
  };
}

export interface CreateOrderData {
  clientId?: string;
  vendorId?: string;
  retailerId?: string;
  manufacturerId?: string;
  serviceId?: string;
  serviceType?: string;
  totalAmount: number;
  currency?: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: unknown;
  notes?: string;
  orderItems: {
    productId: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    title?: string;
    type?: string;
    refId?: string;
  }[];
}

export interface UpdateOrderData {
  status?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded' | 'disputed';
  statusEnhanced?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded' | 'disputed';
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: unknown;
  notes?: string;
  escrowAmount?: number;
  escrowStatus?: string;
  commissionAmount?: number;
  commissionRate?: number;
}

export interface CancelOrderData {
  reason: string;
}

export interface DisputeOrderData {
  reason: string;
  evidence?: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string | null;
  success: boolean;
}

// Orders Service Class
export class OrdersService {
  private baseUrl = '';

  constructor() {
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://stg.urembohub.com/api';
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://urembo.miniroot.co.ke/api';
  }

  // Get all orders with optional status filtering
  async getAllOrders(status?: string): Promise<ApiResponse<Order[]>> {
    try {
      let endpoint = '/orders';
      if (status) {
        endpoint += `?status=${status}`;
      }

      const response = await apiClient.get<ApiResponse<Order[]>>(endpoint);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch orders');
      }

      // Convert snake_case to camelCase for frontend
      const orders: Order[] = (response.data as unknown as Order[]).map((order: Order) => ({
        id: order.id,
        userId: order.userId,
        clientId: order.clientId,
        vendorId: order.vendorId,
        retailerId: order.retailerId,
        manufacturerId: order.manufacturerId,
        serviceId: order.serviceId,
        serviceType: order.serviceType,
        totalAmount: order.totalAmount,
        currency: order.currency,
        status: order.status,
        statusEnhanced: order.statusEnhanced,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        shippingAddress: order.shippingAddress,
        notes: order.notes,
        escrowAmount: order.escrowAmount,
        escrowStatus: order.escrowStatus,
        commissionAmount: order.commissionAmount,
        commissionRate: order.commissionRate,
        confirmedAt: order.confirmedAt,
        completedAt: order.completedAt,
        completionConfirmedAt: order.completionConfirmedAt,
        disputedAt: order.disputedAt,
        autoReleaseAt: order.autoReleaseAt,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        orderItems: order.orderItems,
        user: order.user,
      }));

      return {
        success: true,
        data: orders,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch orders',
        data: null,
      };
    }
  }

  // Get order by ID
  async getOrderById(orderId: string): Promise<ApiResponse<Order | null>> {
    try {
      const response = await apiClient.get<Order>(`/orders/${orderId}`);
      
      if (!response.success || !response.data) {
        return {
          success: response.success,
          data: null,
          error: response.error,
        };
      }

      // Convert snake_case to camelCase for frontend
      const order: Order = {
        id: response.data.id,
        userId: response.data.userId,
        clientId: response.data.clientId,
        vendorId: response.data.vendorId,
        retailerId: response.data.retailerId,
        manufacturerId: response.data.manufacturerId,
        serviceId: response.data.serviceId,
        serviceType: response.data.serviceType,
        totalAmount: response.data.totalAmount,
        currency: response.data.currency,
        status: response.data.status,
        statusEnhanced: response.data.statusEnhanced,
        customerEmail: response.data.customerEmail,
        customerPhone: response.data.customerPhone,
        shippingAddress: response.data.shippingAddress,
        notes: response.data.notes,
        escrowAmount: response.data.escrowAmount,
        escrowStatus: response.data.escrowStatus,
        commissionAmount: response.data.commissionAmount,
        commissionRate: response.data.commissionRate,
        confirmedAt: response.data.confirmedAt,
        completedAt: response.data.completedAt,
        completionConfirmedAt: response.data.completionConfirmedAt,
        disputedAt: response.data.disputedAt,
        autoReleaseAt: response.data.autoReleaseAt,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        orderItems: response.data.orderItems,
        user: response.data.user,
      };
      
      return {
        success: response.success,
        data: order,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch order',
        data: null,
      };
    }
  }

  // Create new order (guest)
  async createOrder(orderData: CreateOrderData): Promise<ApiResponse<Order | null>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        clientId: orderData.clientId,
        vendorId: orderData.vendorId,
        retailerId: orderData.retailerId,
        manufacturerId: orderData.manufacturerId,
        serviceId: orderData.serviceId,
        serviceType: orderData.serviceType,
        totalAmount: orderData.totalAmount,
        currency: orderData.currency || 'KES',
        customerEmail: orderData.customerEmail,
        customerPhone: orderData.customerPhone,
        shipping_address: orderData.shippingAddress,
        notes: orderData.notes,
        order_items: orderData.orderItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          title: item.title,
          type: item.type,
          ref_id: item.refId,
        })),
      };

      const response = await apiClient.post<Order>('/orders', apiPayload);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to create order');
      }

      // Convert snake_case to camelCase for frontend
      const order: Order = {
        id: response.data.id,
        userId: response.data.userId,
        clientId: response.data.clientId,
        vendorId: response.data.vendorId,
        retailerId: response.data.retailerId,
        manufacturerId: response.data.manufacturerId,
        serviceId: response.data.serviceId,
        serviceType: response.data.serviceType,
        totalAmount: response.data.totalAmount,
        currency: response.data.currency,
        status: response.data.status,
        statusEnhanced: response.data.statusEnhanced,
        customerEmail: response.data.customerEmail,
        customerPhone: response.data.customerPhone,
        shippingAddress: response.data.shippingAddress,
        notes: response.data.notes,
        escrowAmount: response.data.escrowAmount,
        escrowStatus: response.data.escrowStatus,
        commissionAmount: response.data.commissionAmount,
        commissionRate: response.data.commissionRate,
        confirmedAt: response.data.confirmedAt,
        completedAt: response.data.completedAt,
        completionConfirmedAt: response.data.completionConfirmedAt,
        disputedAt: response.data.disputedAt,
        autoReleaseAt: response.data.autoReleaseAt,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        orderItems: response.data.orderItems,
        user: response.data.user,
      };

      return {
        success: true,
        data: order,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order',
        data: null,
      };
    }
  }

  // Create authenticated order
  async createAuthenticatedOrder(orderData: CreateOrderData): Promise<ApiResponse<Order | null>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        clientId: orderData.clientId,
        vendorId: orderData.vendorId,
        retailerId: orderData.retailerId,
        manufacturerId: orderData.manufacturerId,
        serviceId: orderData.serviceId,
        serviceType: orderData.serviceType,
        totalAmount: orderData.totalAmount,
        currency: orderData.currency || 'KES',
        customerEmail: orderData.customerEmail,
        customerPhone: orderData.customerPhone,
        shippingAddress: orderData.shippingAddress,
        notes: orderData.notes,
        orderItems: orderData.orderItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          title: item.title,
          type: item.type,
          refId: item.refId,
        })),
      };

      const response = await apiClient.post<Order>('/orders/authenticated', apiPayload);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to create authenticated order');
      }

      // Convert snake_case to camelCase for frontend
      const order: Order = {
        id: response.data.id,
        userId: response.data.userId,
        clientId: response.data.clientId,
        vendorId: response.data.vendorId,
        retailerId: response.data.retailerId,
        manufacturerId: response.data.manufacturerId,
        serviceId: response.data.serviceId,
        serviceType: response.data.serviceType,
        totalAmount: response.data.totalAmount,
        currency: response.data.currency,
        status: response.data.status,
        statusEnhanced: response.data.statusEnhanced,
        customerEmail: response.data.customerEmail,
        customerPhone: response.data.customerPhone,
        shippingAddress: response.data.shippingAddress,
        notes: response.data.notes,
        escrowAmount: response.data.escrowAmount,
        escrowStatus: response.data.escrowStatus,
        commissionAmount: response.data.commissionAmount,
        commissionRate: response.data.commissionRate,
        confirmedAt: response.data.confirmedAt,
        completedAt: response.data.completedAt,
        completionConfirmedAt: response.data.completionConfirmedAt,
        disputedAt: response.data.disputedAt,
        autoReleaseAt: response.data.autoReleaseAt,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        orderItems: response.data.orderItems,
        user: response.data.user,
      };

      return {
        success: true,
        data: order,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create authenticated order',
        data: null,
      };
    }
  }

  // Update order
  async updateOrder(orderId: string, updates: UpdateOrderData): Promise<ApiResponse<Order | null>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload: any = {};
      if (updates.status !== undefined) apiPayload.status = updates.status;
      if (updates.statusEnhanced !== undefined) apiPayload.statusEnhanced = updates.statusEnhanced;
      if (updates.customerEmail !== undefined) apiPayload.customerEmail = updates.customerEmail;
      if (updates.customerPhone !== undefined) apiPayload.customerPhone = updates.customerPhone;
      if (updates.shippingAddress !== undefined) apiPayload.shippingAddress = updates.shippingAddress;
      if (updates.notes !== undefined) apiPayload.notes = updates.notes;
      if (updates.escrowAmount !== undefined) apiPayload.escrowAmount = updates.escrowAmount;
      if (updates.escrowStatus !== undefined) apiPayload.escrowStatus = updates.escrowStatus;
      if (updates.commissionAmount !== undefined) apiPayload.commissionAmount = updates.commissionAmount;
      if (updates.commissionRate !== undefined) apiPayload.commissionRate = updates.commissionRate;

      const response = await apiClient.put<Order>(`/orders/${orderId}`, apiPayload);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to update order');
      }

      // Convert snake_case to camelCase for frontend
      const order: Order = {
        id: response.data.id,
        userId: response.data.userId,
        clientId: response.data.clientId,
        vendorId: response.data.vendorId,
        retailerId: response.data.retailerId,
        manufacturerId: response.data.manufacturerId,
        serviceId: response.data.serviceId,
        serviceType: response.data.serviceType,
        totalAmount: response.data.totalAmount,
        currency: response.data.currency,
        status: response.data.status,
        statusEnhanced: response.data.statusEnhanced,
        customerEmail: response.data.customerEmail,
        customerPhone: response.data.customerPhone,
        shippingAddress: response.data.shippingAddress,
        notes: response.data.notes,
        escrowAmount: response.data.escrowAmount,
        escrowStatus: response.data.escrowStatus,
        commissionAmount: response.data.commissionAmount,
        commissionRate: response.data.commissionRate,
        confirmedAt: response.data.confirmedAt,
        completedAt: response.data.completedAt,
        completionConfirmedAt: response.data.completionConfirmedAt,
        disputedAt: response.data.disputedAt,
        autoReleaseAt: response.data.autoReleaseAt,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        orderItems: response.data.orderItems,
        user: response.data.user,
      };

      return {
        success: true,
        data: order,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update order',
        data: null,
      };
    }
  }

  // Get user's orders
  async getUserOrders(): Promise<ApiResponse<Order[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Order[]>>('/orders/my/orders');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch user orders');
      }

      // Convert snake_case to camelCase for frontend
      const orders: Order[] = (response.data as unknown as Order[]).map((order: Order) => ({
        id: order.id,
        userId: order.userId,
        clientId: order.clientId,
        vendorId: order.vendorId,
        retailerId: order.retailerId,
        manufacturerId: order.manufacturerId,
        serviceId: order.serviceId,
        serviceType: order.serviceType,
        totalAmount: order.totalAmount,
        currency: order.currency,
        status: order.status,
        statusEnhanced: order.statusEnhanced,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        shippingAddress: order.shippingAddress,
        notes: order.notes,
        escrowAmount: order.escrowAmount,
        escrowStatus: order.escrowStatus,
        commissionAmount: order.commissionAmount,
        commissionRate: order.commissionRate,
        confirmedAt: order.confirmedAt,
        completedAt: order.completedAt,
        completionConfirmedAt: order.completionConfirmedAt,
        disputedAt: order.disputedAt,
        autoReleaseAt: order.autoReleaseAt,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        orderItems: order.orderItems,
        user: order.user,
      }));

      return {
        success: true,
        data: orders,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user orders',
        data: null,
      };
    }
  }

  // Confirm order
  async confirmOrder(orderId: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/orders/${orderId}/confirm`);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to confirm order',
        data: null,
      };
    }
  }

  // Complete order
  async completeOrder(orderId: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/orders/${orderId}/complete`);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to complete order',
        data: null,
      };
    }
  }

  // Cancel order
  async cancelOrder(orderId: string, reason: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/orders/${orderId}/cancel`, { reason });
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to cancel order',
        data: null,
      };
    }
  }

  // Dispute order
  async disputeOrder(orderId: string, reason: string, evidence?: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/orders/${orderId}/dispute`, { reason, evidence });
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to dispute order',
        data: null,
      };
    }
  }

  // Get orders by status
  async getOrdersByStatus(status: string): Promise<ApiResponse<Order[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Order[]>>(`/orders/status/${status}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch orders by status');
      }

      // Convert snake_case to camelCase for frontend
      const orders: Order[] = (response.data as unknown as Order[]).map((order: Order) => ({
        id: order.id,
        userId: order.userId,
        clientId: order.clientId,
        vendorId: order.vendorId,
        retailerId: order.retailerId,
        manufacturerId: order.manufacturerId,
        serviceId: order.serviceId,
        serviceType: order.serviceType,
        totalAmount: order.totalAmount,
        currency: order.currency,
        status: order.status,
        statusEnhanced: order.statusEnhanced,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        shippingAddress: order.shippingAddress,
        notes: order.notes,
        escrowAmount: order.escrowAmount,
        escrowStatus: order.escrowStatus,
        commissionAmount: order.commissionAmount,
        commissionRate: order.commissionRate,
        confirmedAt: order.confirmedAt,
        completedAt: order.completedAt,
        completionConfirmedAt: order.completionConfirmedAt,
        disputedAt: order.disputedAt,
        autoReleaseAt: order.autoReleaseAt,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        orderItems: order.orderItems,
        user: order.user,
      }));

      return {
        success: true,
        data: orders,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch orders by status',
        data: null,
      };
    }
  }

  // Get orders by user ID
  async getOrdersByUser(userId: string): Promise<ApiResponse<Order[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Order[]>>(`/orders/user/${userId}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch orders by user');
      }

      // Convert snake_case to camelCase for frontend
      const orders: Order[] = (response.data as unknown as Order[]).map((order: Order) => ({
        id: order.id,
        userId: order.userId,
        clientId: order.clientId,
        vendorId: order.vendorId,
        retailerId: order.retailerId,
        manufacturerId: order.manufacturerId,
        serviceId: order.serviceId,
        serviceType: order.serviceType,
        totalAmount: order.totalAmount,
        currency: order.currency,
        status: order.status,
        statusEnhanced: order.statusEnhanced,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        shippingAddress: order.shippingAddress,
        notes: order.notes,
        escrowAmount: order.escrowAmount,
        escrowStatus: order.escrowStatus,
        commissionAmount: order.commissionAmount,
        commissionRate: order.commissionRate,
        confirmedAt: order.confirmedAt,
        completedAt: order.completedAt,
        completionConfirmedAt: order.completionConfirmedAt,
        disputedAt: order.disputedAt,
        autoReleaseAt: order.autoReleaseAt,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        orderItems: order.orderItems,
        user: order.user,
      }));

      return {
        success: true,
        data: orders,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch orders by user',
        data: null,
      };
    }
  }
}

// Export singleton instance
export const ordersService = new OrdersService();
