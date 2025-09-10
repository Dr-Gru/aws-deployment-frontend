import { useState, useEffect, useCallback, useRef } from 'react';
import { dashboardService } from '@/services/dashboardService';
import { userService } from '@/services';
import { useAuth } from '@/contexts/AuthContext';

// Retailer-specific statistics interface
export interface UserDashboardStats {
  // Product Statistics
  totalProducts: number;
  activeProducts: number;
  
  // Services Statistics
  totalServices: number;
  activeServices: number;
  monthServicesCompletedRate: number;
  monthServices: number;

  // Order Statistics
  totalOrders: number;
  pendingOrders: number;
  
  // Revenue Statistics
  totalRevenue: number;
  todayRevenue: number;
  monthRevenue: number;
  weekRevenue: number;

  // Sales Statistics
  monthSales: number;
  weekSales: number;
  
  // Customer Statistics
  totalCustomers: number;
  newCustomers: number;
}

export const useUserDashboardStats = () => {
  const [stats, setStats] = useState<UserDashboardStats>({
    // Product Statistics
    totalProducts: 0,
    activeProducts: 0,
    
    // Services Statistics
    totalServices: 0,
    activeServices: 0,
    monthServicesCompletedRate: 0,
    monthServices: 0,
    
    // Order Statistics
    totalOrders: 0,
    pendingOrders: 0,
    
    // Revenue Statistics
    totalRevenue: 0,
    todayRevenue: 0,
    monthRevenue: 0,
    weekRevenue: 0,
    
    // Customer Statistics
    totalCustomers: 0,
    newCustomers: 0,
    
    // Sales Statistics
    monthSales: 0,
    weekSales: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const { user, userProfile } = useAuth();
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);

  const fetchUserDashboardStats = useCallback(async () => {
    if (!user || !userProfile || fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    
    try {
      // Fetch all required data in parallel
      const [
        dashboardStatsResponse,
        liveShoppingResponse
      ] = await Promise.all([
        // Get basic dashboard stats
        dashboardService.getDashboardStats(user.id, userProfile.role),
        
        // Get live shopping data (placeholder - would need actual endpoint)
        Promise.resolve({ success: true, data: { sessions: 0, active: 0, viewers: 0 } })
      ]);

      console.log('dashboardStatsResponse', dashboardStatsResponse);

      // Process dashboard stats
      const dashboardStats = dashboardStatsResponse.success ? dashboardStatsResponse.data : null;

      // Calculate monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      

      // Set comprehensive stats
      setStats({
        // Product Statistics
        totalProducts: dashboardStats?.totalProducts || 0,
        activeProducts: dashboardStats?.activeProducts || 0,
        
        // Services Statistics
        totalServices: dashboardStats?.totalServices || 0,
        activeServices: dashboardStats?.activeServices || 0,
        monthServicesCompletedRate: dashboardStats?.monthServicesCompletedRate || 0,
        monthServices: dashboardStats?.monthServices || 0,
        
        // Order Statistics
        totalOrders: dashboardStats?.totalOrders || 0,
        pendingOrders: dashboardStats?.pendingOrders || 0,
        
        // Revenue Statistics
        totalRevenue: dashboardStats?.totalRevenue || 0,
        todayRevenue: dashboardStats?.todayRevenue || 0,
        monthRevenue: dashboardStats?.monthRevenue || 0,
        weekRevenue: dashboardStats?.weekRevenue || 0,
        
        // Customer Statistics
        totalCustomers: dashboardStats?.totalCustomers || 0,
        newCustomers: dashboardStats?.newCustomers || 0,
        
        // Sales Statistics
        monthSales: dashboardStats?.monthSales || 0,
        weekSales: dashboardStats?.weekSales || 0,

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
      fetchUserDashboardStats();
    }
  }, [user, userProfile, fetchUserDashboardStats]);

  return {
    stats,
    loading,
    refetch: fetchUserDashboardStats,
  };
};
