import { apiClient } from '@/lib/api';

// Types for dashboard data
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
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  restockRequests?: number;
  pendingRestockRequests?: number;
}

export interface VendorService {
  id: string;
  vendor_id: string;
  name: string;
  description?: string;
  duration_minutes: number;
  price: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  image_url?: string;
}

export interface VendorBooking {
  id: string;
  client_id: string;
  vendor_id: string;
  service_id: string;
  appointment_date: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  total_amount: number;
  currency: string;
  created_at: string;
  client_name?: string;
  service_name?: string;
}

export interface VendorTransaction {
  id: string;
  vendor_id: string;
  booking_id?: string;
  order_id?: string;
  amount: number;
  commission_amount: number;
  net_amount: number;
  status: 'pending' | 'escrow' | 'released' | 'refunded';
  transaction_type: 'service' | 'order';
  currency: string;
  created_at: string;
}

export interface VendorEarnings {
  totalGross: number;
  totalCommission: number;
  netAvailable: number;
  inEscrow: number;
}

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: {
    name: string;
    image_url?: string;
    retailer_id: string;
  };
}

export interface Order {
  id: string;
  user_id: string | null;
  retailer_id?: string;
  vendor_id?: string;
  status: string;
  total_amount: number;
  currency: string;
  customer_email: string;
  customer_phone?: string;
  shipping_address?: unknown;
  notes?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

// API Response types for pagination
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
  stock_quantity: number;
  is_active: boolean;
  retailer_id?: string;
  manufacturer_id?: string;
  category?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_minutes: number;
  is_active: boolean;
  vendor_id: string;
  category?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// Dashboard Service Class
export class DashboardService {
  private baseUrl = '';

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  }

  // Admin Dashboard Methods
  async getAdminStats(): Promise<ApiResponse<AdminStats>> {
    try {
      // Get all users with their roles and onboarding status
      const usersResponse = await apiClient.get<ApiResponse<User[]>>('/users?limit=1000');
      if (!usersResponse.success || !usersResponse.data) {
        throw new Error('Failed to fetch users');
      }
      
      const users = usersResponse.data as unknown as User[];
      const totalUsers = users.length;
      const activeVendors = users.filter(u => u.role === 'vendor' && u.onboardingStatus === 'approved').length;
      const activeRetailers = users.filter(u => u.role === 'retailer' && u.onboardingStatus === 'approved').length;
      const activeManufacturers = users.filter(u => u.role === 'manufacturer' && u.onboardingStatus === 'approved').length;
      const pendingVerifications = users.filter(u => u.onboardingStatus === 'pending').length;

      // Get all orders for revenue calculation
      const ordersResponse = await apiClient.get<ApiResponse<Order[]>>('/orders?limit=1000');
      if (!ordersResponse.success || !ordersResponse.data) {
        throw new Error('Failed to fetch orders');
      }

      const orders = ordersResponse.data as unknown as Order[];
      const totalRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
      
      const today = new Date().toISOString().split('T')[0];
      const todayRevenue = orders
        .filter(o => o.created_at.startsWith(today))
        .reduce((sum, order) => sum + (order.total_amount || 0), 0);

      // Get products count
      const productsResponse = await apiClient.get<ApiResponse<Product[]>>('/products?limit=1000');
      const products = productsResponse.success ? productsResponse.data as unknown as Product[] || [] : [];
      const totalProducts = products.length;

      // Get services count
      const servicesResponse = await apiClient.get<ApiResponse<Service[]>>('/services?limit=1000');
      const services = servicesResponse.success ? servicesResponse.data as unknown as Service[] || [] : [];
      const totalServices = services.length;

      const stats: AdminStats = {
        totalUsers,
        activeVendors,
        activeRetailers,
        activeManufacturers,
        totalRevenue,
        todayRevenue,
        pendingVerifications,
        totalOrders: orders.length,
        totalProducts,
        totalServices,
      };

      return {
        success: true,
        data: stats,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch admin stats',
        data: null,
      };
    }
  }

  // General Dashboard Stats (for different user roles)
  async getDashboardStats(userId: string, userRole: string): Promise<ApiResponse<DashboardStats>> {
    try {
      const stats: DashboardStats = {
        totalProducts: 0,
        activeProducts: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        totalOrders: 0,
        pendingOrders: 0,
        completedOrders: 0,
        totalRevenue: 0,
        todayRevenue: 0,
      };

      // Get products based on user role
      let productsResponse: ApiResponse<Product[]>;
      if (userRole === 'retailer') {
        const response = await apiClient.get<ApiResponse<Product[]>>(`/products/my/products?limit=1000`);
        productsResponse = {
          success: response.success,
          data: response.data as unknown as Product[],
          error: response.error
        };
      } else if (userRole === 'manufacturer') {
        const response = await apiClient.get<ApiResponse<Product[]>>(`/products?manufacturerId=${userId}&limit=1000`);
        productsResponse = {
          success: response.success,
          data: response.data as unknown as Product[],
          error: response.error
        };
      } else {
        const response = await apiClient.get<ApiResponse<Product[]>>('/products?limit=1000');
        productsResponse = {
          success: response.success,
          data: response.data as unknown as Product[],
          error: response.error
        };
      }

      if (productsResponse.success && productsResponse.data) {
        const products = productsResponse.data as unknown as Product[];
        stats.totalProducts = products.length;
        stats.activeProducts = products.filter(p => p.is_active && p.stock_quantity > 0).length;
        stats.lowStockProducts = products.filter(p => p.stock_quantity > 0 && p.stock_quantity < 10).length;
        stats.outOfStockProducts = products.filter(p => p.stock_quantity === 0).length;
      }

      // Get orders based on user role
      if (userRole === 'retailer' || userRole === 'manufacturer') {
        const ordersResponse = await apiClient.get<ApiResponse<Order[]>>(`/orders/user/${userId}?limit=1000`);
        if (ordersResponse.success && ordersResponse.data) {
          const orders = ordersResponse.data as unknown as Order[];
          const today = new Date().toISOString().split('T')[0];

          stats.totalOrders = orders.length;
          stats.pendingOrders = orders.filter(o => o.status === 'pending').length;
          stats.completedOrders = orders.filter(o => o.status === 'delivered' || o.status === 'completed').length;
          stats.totalRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
          stats.todayRevenue = orders
            .filter(o => o.created_at.startsWith(today))
            .reduce((sum, order) => sum + (order.total_amount || 0), 0);
        }
      } else if (userRole === 'vendor') {
        // For vendors, get appointments instead of orders
        const appointmentsResponse = await apiClient.get<ApiResponse<VendorBooking[]>>(`/appointments?vendorId=${userId}&limit=1000`);
        if (appointmentsResponse.success && appointmentsResponse.data) {
          const appointments = appointmentsResponse.data as unknown as VendorBooking[];
          const today = new Date().toISOString().split('T')[0];

          stats.totalOrders = appointments.length;
          stats.pendingOrders = appointments.filter(a => a.status === 'pending').length;
          stats.completedOrders = appointments.filter(a => a.status === 'completed').length;
          stats.totalRevenue = appointments.reduce((sum, appt) => sum + (appt.total_amount || 0), 0);
          stats.todayRevenue = appointments
            .filter(a => a.created_at.startsWith(today))
            .reduce((sum, appt) => sum + (appt.total_amount || 0), 0);
        }
      }

      return {
        success: true,
        data: stats,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch dashboard stats',
        data: null,
      };
    }
  }

  // Vendor Dashboard Methods
  async getVendorServices(vendorId: string): Promise<ApiResponse<VendorService[]>> {
    try {
      const response = await apiClient.get<ApiResponse<VendorService[]>>(`/services/my/services?limit=1000`);
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch vendor services');
      }

      return {
        success: true,
        data: response.data as unknown as VendorService[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch vendor services',
        data: null,
      };
    }
  }

  async getVendorBookings(vendorId: string): Promise<ApiResponse<VendorBooking[]>> {
    try {
      const response = await apiClient.get<ApiResponse<VendorBooking[]>>(`/appointments?vendorId=${vendorId}&limit=20`);
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch vendor bookings');
      }

      const bookings = response.data as unknown as VendorBooking[];

      // Enrich bookings with client and service names
      const enrichedBookings = await Promise.all(
        bookings.map(async (booking) => {
          const [clientResponse, serviceResponse] = await Promise.all([
            apiClient.get<User>(`/users/${booking.client_id}`),
            apiClient.get<VendorService>(`/services/${booking.service_id}`)
          ]);

          return {
            ...booking,
            client_name: clientResponse.success ? clientResponse.data?.fullName || 'Unknown Client' : 'Unknown Client',
            service_name: serviceResponse.success ? serviceResponse.data?.name || 'Unknown Service' : 'Unknown Service',
          };
        })
      );

      return {
        success: true,
        data: enrichedBookings,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch vendor bookings',
        data: null,
      };
    }
  }

  async getVendorTransactions(vendorId: string): Promise<ApiResponse<VendorTransaction[]>> {
    try {
      // Note: This endpoint might need to be implemented in the API
      // For now, we'll return an empty array as a placeholder
      const response = await apiClient.get<ApiResponse<VendorTransaction[]>>(`/vendor-transactions?vendorId=${vendorId}&limit=1000`);
      
      if (!response.success) {
        // If endpoint doesn't exist, return empty array
        return {
          success: true,
          data: [],
          error: null,
        };
      }

      return {
        success: true,
        data: (response.data as unknown as VendorTransaction[]) || [],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch vendor transactions',
        data: null,
      };
    }
  }

  async updateBookingStatus(bookingId: string, status: 'confirmed' | 'completed' | 'cancelled'): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/appointments/${bookingId}/status`, { status });
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update booking status',
        data: null,
      };
    }
  }

  // Orders Methods
  async getOrders(userId?: string): Promise<ApiResponse<Order[]>> {
    try {
      let endpoint = '/orders?limit=1000';
      if (userId) {
        endpoint = `/orders/user/${userId}?limit=1000`;
      }

      const response = await apiClient.get<ApiResponse<Order[]>>(endpoint);
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch orders');
      }

      return {
        success: true,
        data: response.data as unknown as Order[],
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

  async getOrderById(orderId: string): Promise<ApiResponse<Order | null>> {
    try {
      const response = await apiClient.get<Order>(`/orders/${orderId}`);
      return {
        success: response.success,
        data: response.data || null,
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

  async updateOrderStatus(orderId: string, newStatus: string, notes?: string): Promise<ApiResponse<boolean>> {
    try {
      const updateData: { status: string; notes?: string } = { status: newStatus };
      if (notes) {
        updateData.notes = notes;
      }

      const response = await apiClient.patch(`/orders/${orderId}`, updateData);
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update order status',
        data: null,
      };
    }
  }

  // Utility Methods
  async getLowStockProducts(threshold: number = 10): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Product[]>>(`/products/low-stock?threshold=${threshold}&limit=1000`);
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch low stock products');
      }

      return {
        success: true,
        data: response.data as unknown as Product[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch low stock products',
        data: null,
      };
    }
  }

  async getUsersByRole(role: string): Promise<ApiResponse<User[]>> {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>(`/users/role/${role}?limit=1000`);
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch users by role');
      }

      return {
        success: true,
        data: response.data as unknown as User[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users by role',
        data: null,
      };
    }
  }

  async getUsersByOnboardingStatus(status: string): Promise<ApiResponse<User[]>> {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>(`/users/onboarding/${status}?limit=1000`);
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch users by onboarding status');
      }

      return {
        success: true,
        data: response.data as unknown as User[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users by onboarding status',
        data: null,
      };
    }
  }

  // Get pending verifications from appointments
  async getPendingVerifications(): Promise<ApiResponse<User[]>> {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>('/users/unverified?limit=3');
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch pending verifications');
      }

      return {
        success: true,
        data: response.data as unknown as User[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch pending verifications',
        data: null,
      };
    }
  }
}

// Export singleton instance
export const dashboardService = new DashboardService();
