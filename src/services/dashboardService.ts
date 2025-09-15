import { apiClient } from '@/lib/api';
import {
  AdminStats,
  DashboardStats,
  VendorService,
  VendorBooking,
  VendorTransaction,
  VendorEarnings,
  OrderItem,
  Order,
  ServiceAppointment,
  ApiResponse,
  User,
  Product,
  Service,
} from '@/types';

// Dashboard Service Class
export class DashboardService {
  private baseUrl = '';

  constructor() {
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://stg.urembohub.com/api';
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://urembo.miniroot.co.ke/api';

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
      const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      
      const today = new Date().toISOString().split('T')[0];
      const todayRevenue = orders
        .filter(o => o.createdAt.startsWith(today))
        .reduce((sum, order) => sum + (order.totalAmount || 0), 0);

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
        totalServices: 0,
        activeServices: 0,
        monthServicesCompletedRate: 0,
        monthServices: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0,
        todayRevenue: 0,
        monthRevenue: 0,
        weekRevenue: 0,
        monthSales: 0,
        weekSales: 0,
        totalCustomers: 0,
        newCustomers: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        completedOrders: 0
      };

      // Get products based on user role
      let productsResponse: ApiResponse<Product[]>;
      let servicesResponse: ApiResponse<Service[]>;
      if (userRole === 'retailer') {
        const response = await apiClient.get<ApiResponse<Product[]>>(`/products/my/products?limit=1000`);
        productsResponse = {
          success: response.success,
          data: response.data as unknown as Product[],
          error: response.error
        };
      } else if (userRole === 'manufacturer') {
        const response = await apiClient.get<ApiResponse<Product[]>>(`/products/my/products?limit=1000`);
        productsResponse = {
          success: response.success,
          data: response.data as unknown as Product[],
          error: response.error
        };
      } else if (userRole === 'vendor') {
        const response = await apiClient.get<ApiResponse<Service[]>>(`/services/my/services?limit=1000`);
        servicesResponse = {
          success: response.success,
          data: response.data as unknown as Service[],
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

      if (userRole !== 'vendor' && productsResponse.success && productsResponse.data) {
        const products = productsResponse.data as unknown as Product[];
        stats.totalProducts = products.length;
        stats.activeProducts = products.filter(p => p.isActive && p.stockQuantity > 0).length;
        stats.lowStockProducts = products.filter(p => p.isActive && p.stockQuantity > 0 && p.stockQuantity < 50).length;
        stats.outOfStockProducts = products.filter(p => p.isActive && p.stockQuantity === 0).length;
      }

      if (userRole !== 'manufacturer' && userRole !== 'retailer' && servicesResponse.success && servicesResponse.data) {
        const services = servicesResponse.data as unknown as Service[];
        stats.totalServices = services.length;
        stats.activeServices = services.filter(s => s.isActive).length;
      }

      // Get order items based on user role
      if (userRole === 'retailer' || userRole === 'manufacturer') {
        const orderItemsResponse = await apiClient.get<ApiResponse<OrderItem[]>>(`/orders/retailer/${userId}/order-items?limit=1000`);
        console.log('response___orderItemsResponse', orderItemsResponse);
        if (orderItemsResponse.success && orderItemsResponse.data) {
          const orderItems = orderItemsResponse.data as unknown as OrderItem[];
          const today = new Date().toISOString().split('T')[0];
          const thisWeek = new Date();
          thisWeek.setDate(thisWeek.getDate() - 7);
          const thisMonth = new Date();
          thisMonth.setMonth(thisMonth.getMonth() - 1);

          stats.totalOrders = orderItems.length;
          stats.totalRevenue = orderItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
          
          // Calculate today's revenue
          stats.todayRevenue = orderItems
            .filter(item => item.order?.createdAt && item.order.createdAt.startsWith(today))
            .reduce((sum, item) => sum + (item.totalPrice || 0), 0);
          
          // Calculate this week's revenue
          stats.weekRevenue = orderItems
            .filter(item => item.order?.createdAt && new Date(item.order.createdAt) >= thisWeek)
            .reduce((sum, item) => sum + (item.totalPrice || 0), 0);
          
          // Calculate this month's revenue
          stats.monthRevenue = orderItems
            .filter(item => item.order?.createdAt && new Date(item.order.createdAt) >= thisMonth)
            .reduce((sum, item) => sum + (item.totalPrice || 0), 0);

          // Calculate total customers (unique clientIds)
          const uniqueClientIds = new Set(orderItems.map(item => item.order?.clientId).filter(Boolean));
          stats.totalCustomers = uniqueClientIds.size;

          // Calculate new customers this week (unique clientIds from this week)
          const thisWeekClientIds = new Set(
            orderItems
              .filter(item => item.order?.createdAt && new Date(item.order.createdAt) >= thisWeek)
              .map(item => item.order?.clientId)
              .filter(Boolean)
          );
          stats.newCustomers = thisWeekClientIds.size;

          // Calculate orders by day (today)
          stats.monthSales = orderItems
            .filter(item => item.order?.createdAt && new Date(item.order.createdAt) >= thisMonth)
            .length;

          // Calculate orders by week (this week)
          stats.weekSales = orderItems
            .filter(item => item.order?.createdAt && new Date(item.order.createdAt) >= thisWeek)
            .length;
        }
      } else if (userRole === 'vendor') {
        // For vendors, get service appointments from orders service
        const serviceAppointmentsResponse = await apiClient.get<ApiResponse<ServiceAppointment[]>>(`/orders/vendor/${userId}/service-appointments?limit=1000`);
        if (serviceAppointmentsResponse.success && serviceAppointmentsResponse.data) {
          const serviceAppointments = serviceAppointmentsResponse.data as unknown as ServiceAppointment[];
          const today = new Date().toISOString().split('T')[0];
          const thisWeek = new Date();
          thisWeek.setDate(thisWeek.getDate() - 7);
          const thisMonth = new Date();
          thisMonth.setMonth(thisMonth.getMonth() - 1);

          stats.totalOrders = serviceAppointments.length;
          stats.pendingOrders = serviceAppointments.filter(a => a.status === 'pending').length;
          stats.completedOrders = serviceAppointments.filter(a => a.status === 'completed').length;
          stats.monthServicesCompletedRate = stats.completedOrders / stats.totalOrders * 100;
          stats.totalRevenue = serviceAppointments.reduce((sum, appt) => sum + (appt.servicePrice || 0), 0);
          
          // Calculate today's revenue
          stats.todayRevenue = serviceAppointments
            .filter(a => a.createdAt && a.createdAt.startsWith(today))
            .reduce((sum, appt) => sum + (appt.servicePrice || 0), 0);
          
          // Calculate this week's revenue
          stats.weekRevenue = serviceAppointments
            .filter(a => a.createdAt && new Date(a.createdAt) >= thisWeek)
            .reduce((sum, appt) => sum + (appt.servicePrice || 0), 0);
          
          // Calculate this month's revenue
          stats.monthRevenue = serviceAppointments
            .filter(a => a.createdAt && new Date(a.createdAt) >= thisMonth)
            .reduce((sum, appt) => sum + (appt.servicePrice || 0), 0);

          // Calculate total customers (unique clientIds)
          const uniqueClientIds = new Set(serviceAppointments.map(appt => appt.order?.clientId).filter(Boolean));
          stats.totalCustomers = uniqueClientIds.size;

          // Calculate new customers this week (unique clientIds from this week)
          const thisWeekClientIds = new Set(
            serviceAppointments
              .filter(appt => appt.createdAt && new Date(appt.createdAt) >= thisWeek)
              .map(appt => appt.order?.clientId)
              .filter(Boolean)
          );
          stats.newCustomers = thisWeekClientIds.size;

          // Calculate orders by day (today)
          stats.monthSales = serviceAppointments
            .filter(appt => appt.createdAt && new Date(appt.createdAt) >= thisMonth)
            .length;

          // Calculate orders by week (this week)
          stats.weekSales = serviceAppointments
            .filter(appt => appt.createdAt && new Date(appt.createdAt) >= thisWeek)
            .length;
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
            apiClient.get<User>(`/users/${booking.clientId}`),
            apiClient.get<VendorService>(`/services/${booking.serviceId}`)
          ]);

          return {
            ...booking,
            clientName: clientResponse.success ? clientResponse.data?.fullName || 'Unknown Client' : 'Unknown Client',
            serviceName: serviceResponse.success ? serviceResponse.data?.name || 'Unknown Service' : 'Unknown Service',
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
