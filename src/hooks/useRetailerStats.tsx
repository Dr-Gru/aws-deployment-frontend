import { useState, useEffect, useCallback, useRef } from 'react';
import { dashboardService } from '@/services/dashboardService';
import { userService } from '@/services';
import { useAuth } from '@/contexts/AuthContext';

// Retailer-specific statistics interface
export interface RetailerStats {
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
  
  // Customer Statistics
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  
  // Inventory Management
  inventoryValue: number;
  averageStockLevel: number;
  fastMovingProducts: number;
  slowMovingProducts: number;
  
  // Sales Performance
  averageOrderValue: number;
  conversionRate: number;
  customerRetentionRate: number;
  
  // Live Shopping & Marketing
  liveShoppingSessions: number;
  activeLiveSessions: number;
  totalViewers: number;
  
  // B2B Operations
  b2bOrders: number;
  pendingB2bOrders: number;
  manufacturerPartnerships: number;
  
  // Performance Metrics
  orderFulfillmentRate: number;
  customerSatisfactionScore: number;
  salesGrowthRate: number;
}

export const useRetailerStats = () => {
  const [stats, setStats] = useState<RetailerStats>({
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
    
    // Customer Statistics
    totalCustomers: 0,
    newCustomers: 0,
    returningCustomers: 0,
    
    // Inventory Management
    inventoryValue: 0,
    averageStockLevel: 0,
    fastMovingProducts: 0,
    slowMovingProducts: 0,
    
    // Sales Performance
    averageOrderValue: 0,
    conversionRate: 0,
    customerRetentionRate: 0,
    
    // Live Shopping & Marketing
    liveShoppingSessions: 0,
    activeLiveSessions: 0,
    totalViewers: 0,
    
    // B2B Operations
    b2bOrders: 0,
    pendingB2bOrders: 0,
    manufacturerPartnerships: 0,
    
    // Performance Metrics
    orderFulfillmentRate: 0,
    customerSatisfactionScore: 0,
    salesGrowthRate: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const { user, userProfile } = useAuth();
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);

  const fetchRetailerStats = useCallback(async () => {
    if (!user || !userProfile || fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    
    try {
      // Fetch all required data in parallel
      const [
        dashboardStatsResponse,
        customersResponse,
        manufacturersResponse,
        liveShoppingResponse
      ] = await Promise.all([
        // Get basic dashboard stats
        dashboardService.getDashboardStats(user.id, userProfile.role),
        
        // Get customer data (users with client role)
        userService.getUsersByRole('client'),
        
        // Get manufacturer partnerships
        userService.getUsersByRole('manufacturer'),
        
        // Get live shopping data (placeholder - would need actual endpoint)
        Promise.resolve({ success: true, data: { sessions: 0, active: 0, viewers: 0 } })
      ]);

      // Process dashboard stats
      const dashboardStats = dashboardStatsResponse.success ? dashboardStatsResponse.data : null;
      
      // Process customer data
      const customers = customersResponse.success ? customersResponse.data : [];
      const newCustomers = customers.filter(c => {
        const customerDate = new Date(c.createdAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return customerDate >= thirtyDaysAgo;
      });
      const returningCustomers = customers.filter(c => c.onboardingStatus === 'approved');

      // Process manufacturer data
      const manufacturers = manufacturersResponse.success ? manufacturersResponse.data : [];
      const activeManufacturers = manufacturers.filter(m => m.onboardingStatus === 'approved' && m.isVerified);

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

      // Calculate inventory metrics
      const inventoryValue = dashboardStats?.totalProducts * 100; // Simplified calculation
      const averageStockLevel = dashboardStats?.totalProducts > 0 
        ? (dashboardStats.lowStockProducts / dashboardStats.totalProducts) * 100 
        : 0;

      // Calculate sales performance
      const conversionRate = customers.length > 0 ? (dashboardStats?.totalOrders / customers.length) * 100 : 0;
      const customerRetentionRate = customers.length > 0 ? (returningCustomers.length / customers.length) * 100 : 0;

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
        
        // Customer Statistics
        totalCustomers: customers.length,
        newCustomers: newCustomers.length,
        returningCustomers: returningCustomers.length,
        
        // Inventory Management
        inventoryValue: inventoryValue,
        averageStockLevel: averageStockLevel,
        fastMovingProducts: Math.floor(dashboardStats?.totalProducts * 0.3) || 0, // 30% of products
        slowMovingProducts: Math.floor(dashboardStats?.totalProducts * 0.2) || 0, // 20% of products
        
        // Sales Performance
        averageOrderValue: averageOrderValue,
        conversionRate: conversionRate,
        customerRetentionRate: customerRetentionRate,
        
        // Live Shopping & Marketing (placeholder values - would need actual endpoints)
        liveShoppingSessions: 0,
        activeLiveSessions: 0,
        totalViewers: 0,
        
        // B2B Operations
        b2bOrders: 0, // Would need to calculate from orders with manufacturer
        pendingB2bOrders: 0, // Would need to calculate
        manufacturerPartnerships: activeManufacturers.length,
        
        // Performance Metrics
        orderFulfillmentRate: orderFulfillmentRate,
        customerSatisfactionScore: 4.8, // Placeholder - would need customer feedback data
        salesGrowthRate: 0, // Would need historical data to calculate
      });

      hasFetchedRef.current = true;
      
    } catch (error) {
      console.error('Error fetching retailer stats:', error);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (user && userProfile && !hasFetchedRef.current) {
      fetchRetailerStats();
    }
  }, [user, userProfile, fetchRetailerStats]);

  return {
    stats,
    loading,
    refetch: fetchRetailerStats,
  };
};
