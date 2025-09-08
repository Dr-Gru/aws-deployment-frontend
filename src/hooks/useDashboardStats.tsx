import { useState, useEffect, useCallback, useRef } from 'react';
import { dashboardService, DashboardStats } from '@/services/dashboardService';
import { useAuth } from '@/contexts/AuthContext';

export const useDashboardStats = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    todayRevenue: 0,
  });
  const [loading, setLoading] = useState(false);
  const { user, userProfile } = useAuth();
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);

  const fetchDashboardStats = useCallback(async () => {
    if (!user || !userProfile || fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    try {
      const response = await dashboardService.getDashboardStats(user.id, userProfile.role);
      
      if (response.success && response.data) {
        setStats(response.data);
        hasFetchedRef.current = true;
      } else {
        console.error('Error fetching dashboard stats:', response.error);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (user && userProfile && !hasFetchedRef.current) {
      fetchDashboardStats();
    }
  }, [user, userProfile, fetchDashboardStats]);

  return {
    stats,
    loading,
    refetch: fetchDashboardStats,
  };
};