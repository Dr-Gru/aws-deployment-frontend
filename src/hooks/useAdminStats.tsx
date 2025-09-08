import { useState, useEffect, useCallback } from 'react';
import { dashboardService, AdminStats } from '@/services/dashboardService';

export const useAdminStats = () => {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeVendors: 0,
    activeRetailers: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    pendingVerifications: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalServices: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchAdminStats = useCallback(async () => {
    setLoading(true);
    try {
      const response = await dashboardService.getAdminStats();
      console.log('responsee*****************************', response);
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        console.error('Error fetching admin stats:', response.error);
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminStats();
  }, [fetchAdminStats]);

  return {
    stats,
    loading,
    refetch: fetchAdminStats,
  };
};