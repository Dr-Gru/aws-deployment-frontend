import { useState, useEffect, useCallback, useRef } from 'react';
import { dashboardService } from '@/services/dashboardService';
import { userService } from '@/services';
import { useAuth } from '@/contexts/AuthContext';

// Manufacturer-specific statistics interface
export interface ManufacturerStats {
  // Product Statistics
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  
  // Order Statistics
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  
  // Revenue Statistics
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  
  // Restock & Inventory
  restockRequests: number;
  pendingRestockRequests: number;
  completedRestockRequests: number;
  
  // Retailer Partnerships
  totalRetailers: number;
  activeRetailers: number;
  pendingRetailerRequests: number;
  
  // Production Metrics
  totalProductionBatches: number;
  completedBatches: number;
  inProgressBatches: number;
  
  // Quality & Compliance
  qualityChecksPassed: number;
  qualityChecksFailed: number;
  complianceIssues: number;
  
  // Performance Metrics
  averageOrderValue: number;
  orderFulfillmentRate: number;
  customerSatisfactionScore: number;
}

export const useManufacturerStats = () => {
  const [stats, setStats] = useState<ManufacturerStats>({
    // Product Statistics
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    
    // Order Statistics
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    
    // Revenue Statistics
    totalRevenue: 0,
    todayRevenue: 0,
    monthlyRevenue: 0,
    
    // Restock & Inventory
    restockRequests: 0,
    pendingRestockRequests: 0,
    completedRestockRequests: 0,
    
    // Retailer Partnerships
    totalRetailers: 0,
    activeRetailers: 0,
    pendingRetailerRequests: 0,
    
    // Production Metrics
    totalProductionBatches: 0,
    completedBatches: 0,
    inProgressBatches: 0,
    
    // Quality & Compliance
    qualityChecksPassed: 0,
    qualityChecksFailed: 0,
    complianceIssues: 0,
    
    // Performance Metrics
    averageOrderValue: 0,
    orderFulfillmentRate: 0,
    customerSatisfactionScore: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const { user, userProfile } = useAuth();
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);

  const fetchManufacturerStats = useCallback(async () => {
    if (!user || !userProfile || fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    
    try {
      // Fetch all required data in parallel
      const [
        dashboardStatsResponse,
        retailersResponse,
        restockRequestsResponse,
        productionBatchesResponse,
        qualityChecksResponse
      ] = await Promise.all([
        // Get basic dashboard stats
        dashboardService.getDashboardStats(user.id, userProfile.role),
        
        // Get retailer partnerships
        userService.getUsersByRole('retailer'),
        
        // Get restock requests (placeholder - would need actual endpoint)
        Promise.resolve({ success: true, data: [] }),
        
        // Get production batches (placeholder - would need actual endpoint)
        Promise.resolve({ success: true, data: [] }),
        
        // Get quality checks (placeholder - would need actual endpoint)
        Promise.resolve({ success: true, data: [] })
      ]);

      // Process dashboard stats
      const dashboardStats = dashboardStatsResponse.success ? dashboardStatsResponse.data : null;
      
      // Process retailer data
      const retailers = retailersResponse.success ? retailersResponse.data : [];
      const activeRetailers = retailers.filter(r => r.onboardingStatus === 'approved' && r.isVerified);
      const pendingRetailerRequests = retailers.filter(r => 
        r.onboardingStatus === 'pending' || 
        r.onboardingStatus === 'submitted' ||
        r.onboardingStatus === 'revision_requested'
      );

      // Calculate monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const monthlyRevenue = dashboardStats?.totalRevenue || 0; // Simplified for now

      // Calculate performance metrics
      const averageOrderValue = dashboardStats?.totalOrders > 0 
        ? (dashboardStats.totalRevenue / dashboardStats.totalOrders) 
        : 0;
      
      const orderFulfillmentRate = dashboardStats?.totalOrders > 0 
        ? ((dashboardStats.completedOrders / dashboardStats.totalOrders) * 100) 
        : 0;

      // Set comprehensive stats
      setStats({
        // Product Statistics
        totalProducts: dashboardStats?.totalProducts || 0,
        activeProducts: dashboardStats?.activeProducts || 0,
        lowStockProducts: dashboardStats?.lowStockProducts || 0,
        outOfStockProducts: dashboardStats?.outOfStockProducts || 0,
        
        // Order Statistics
        totalOrders: dashboardStats?.totalOrders || 0,
        pendingOrders: dashboardStats?.pendingOrders || 0,
        completedOrders: dashboardStats?.completedOrders || 0,
        cancelledOrders: 0, // Would need to calculate from orders
        
        // Revenue Statistics
        totalRevenue: dashboardStats?.totalRevenue || 0,
        todayRevenue: dashboardStats?.todayRevenue || 0,
        monthlyRevenue: monthlyRevenue,
        
        // Restock & Inventory
        restockRequests: dashboardStats?.restockRequests || 0,
        pendingRestockRequests: dashboardStats?.pendingRestockRequests || 0,
        completedRestockRequests: 0, // Would need to calculate
        
        // Retailer Partnerships
        totalRetailers: retailers.length,
        activeRetailers: activeRetailers.length,
        pendingRetailerRequests: pendingRetailerRequests.length,
        
        // Production Metrics (placeholder values - would need actual endpoints)
        totalProductionBatches: 0,
        completedBatches: 0,
        inProgressBatches: 0,
        
        // Quality & Compliance (placeholder values - would need actual endpoints)
        qualityChecksPassed: 0,
        qualityChecksFailed: 0,
        complianceIssues: 0,
        
        // Performance Metrics
        averageOrderValue: averageOrderValue,
        orderFulfillmentRate: orderFulfillmentRate,
        customerSatisfactionScore: 0, // Would need customer feedback data
      });

      hasFetchedRef.current = true;
      
    } catch (error) {
      console.error('Error fetching manufacturer stats:', error);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (user && userProfile && !hasFetchedRef.current) {
      fetchManufacturerStats();
    }
  }, [user, userProfile, fetchManufacturerStats]);

  return {
    stats,
    loading,
    refetch: fetchManufacturerStats,
  };
};
