/**
 * Dashboard Service Integration Tests
 * 
 * These tests verify that the dashboard service correctly maps to the API endpoints
 * and handles responses appropriately.
 */

import { dashboardService } from './dashboardService';

// Mock the apiClient
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

import { apiClient } from '@/lib/api';

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>;

describe('DashboardService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAdminStats', () => {
    it('should fetch admin statistics correctly', async () => {
      // Mock API responses
      const mockUsers = {
        success: true,
        data: {
          data: [
            { id: '1', role: 'vendor', onboarding_status: 'approved' },
            { id: '2', role: 'retailer', onboarding_status: 'approved' },
            { id: '3', role: 'vendor', onboarding_status: 'pending' },
          ],
          total: 3,
        },
      };

      const mockOrders = {
        success: true,
        data: {
          data: [
            { id: '1', total_amount: 100, created_at: '2024-01-01T00:00:00Z' },
            { id: '2', total_amount: 200, created_at: '2024-01-02T00:00:00Z' },
          ],
          total: 2,
        },
      };

      const mockProducts = {
        success: true,
        data: { total: 50 },
      };

      const mockServices = {
        success: true,
        data: { total: 25 },
      };

      mockApiClient.get
        .mockResolvedValueOnce(mockUsers)
        .mockResolvedValueOnce(mockOrders)
        .mockResolvedValueOnce(mockProducts)
        .mockResolvedValueOnce(mockServices);

      const result = await dashboardService.getAdminStats();

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        totalUsers: 3,
        activeVendors: 1,
        activeRetailers: 1,
        totalRevenue: 300,
        todayRevenue: 0, // No orders from today
        pendingVerifications: 1,
        totalOrders: 2,
        totalProducts: 50,
        totalServices: 25,
      });

      // Verify API calls
      expect(mockApiClient.get).toHaveBeenCalledWith('/users?limit=1000');
      expect(mockApiClient.get).toHaveBeenCalledWith('/orders?limit=1000');
      expect(mockApiClient.get).toHaveBeenCalledWith('/products?limit=1000');
      expect(mockApiClient.get).toHaveBeenCalledWith('/services?limit=1000');
    });

    it('should handle API errors gracefully', async () => {
      mockApiClient.get.mockResolvedValue({
        success: false,
        error: 'API Error',
        data: null,
      });

      const result = await dashboardService.getAdminStats();

      expect(result.success).toBe(false);
      expect(result.error).toBe('API Error');
    });
  });

  describe('getDashboardStats', () => {
    it('should fetch retailer dashboard stats', async () => {
      const mockProducts = {
        success: true,
        data: {
          data: [
            { id: '1', stock_quantity: 5, is_active: true },
            { id: '2', stock_quantity: 0, is_active: true },
            { id: '3', stock_quantity: 15, is_active: false },
          ],
        },
      };

      const mockOrders = {
        success: true,
        data: {
          data: [
            { id: '1', total_amount: 100, status: 'pending', created_at: '2024-01-01T00:00:00Z' },
            { id: '2', total_amount: 200, status: 'delivered', created_at: '2024-01-02T00:00:00Z' },
          ],
        },
      };

      mockApiClient.get
        .mockResolvedValueOnce(mockProducts)
        .mockResolvedValueOnce(mockOrders);

      const result = await dashboardService.getDashboardStats('user123', 'retailer');

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        totalProducts: 3,
        activeProducts: 1, // Only one active with stock > 0
        lowStockProducts: 1, // One with stock < 10
        outOfStockProducts: 1, // One with stock = 0
        totalOrders: 2,
        pendingOrders: 1,
        completedOrders: 1,
        totalRevenue: 300,
        todayRevenue: 0,
      });
    });
  });

  describe('getVendorServices', () => {
    it('should fetch vendor services', async () => {
      const mockServices = {
        success: true,
        data: {
          data: [
            { id: '1', name: 'Service 1', price: 100 },
            { id: '2', name: 'Service 2', price: 200 },
          ],
        },
      };

      mockApiClient.get.mockResolvedValue(mockServices);

      const result = await dashboardService.getVendorServices('vendor123');

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(mockApiClient.get).toHaveBeenCalledWith('/services/my/services?limit=1000');
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const mockResponse = {
        success: true,
        data: { id: 'order123', status: 'delivered' },
      };

      mockApiClient.patch.mockResolvedValue(mockResponse);

      const result = await dashboardService.updateOrderStatus('order123', 'delivered', 'Order completed');

      expect(result.success).toBe(true);
      expect(mockApiClient.patch).toHaveBeenCalledWith('/orders/order123', {
        status: 'delivered',
        notes: 'Order completed',
      });
    });
  });
});

// Integration test example (requires running API server)
describe('DashboardService Integration', () => {
  // These tests would require a running API server
  // and would test actual HTTP requests
  
  it.skip('should connect to real API server', async () => {
    // This test would be enabled when testing against a real server
    const result = await dashboardService.getAdminStats();
    expect(result.success).toBe(true);
  });
});
