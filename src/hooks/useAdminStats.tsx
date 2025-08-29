import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AdminStats {
  totalUsers: number;
  activeVendors: number;
  activeRetailers: number;
  totalRevenue: number;
  todayRevenue: number;
  pendingVerifications: number;
  totalOrders: number;
  totalProducts: number;
  totalServices: number;
}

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
      // Fetch user counts
      const { data: profiles } = await supabase
        .from('profiles')
        .select('role, onboarding_status');

      const totalUsers = profiles?.length || 0;
      const activeVendors = profiles?.filter(p => p.role === 'vendor' && p.onboarding_status === 'approved').length || 0;
      const activeRetailers = profiles?.filter(p => p.role === 'retailer' && p.onboarding_status === 'approved').length || 0;
      const pendingVerifications = profiles?.filter(p => p.onboarding_status === 'pending').length || 0;

      // Fetch orders for revenue calculation
      const { data: orders } = await supabase
        .from('orders')
        .select('total_amount, created_at');

      const totalRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
      
      const today = new Date().toISOString().split('T')[0];
      const todayRevenue = orders?.filter(o => o.created_at.startsWith(today))
        .reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      // Fetch product and service counts
      const { data: products } = await supabase
        .from('products')
        .select('id');

      const { data: services } = await supabase
        .from('services')
        .select('id');

      setStats({
        totalUsers,
        activeVendors,
        activeRetailers,
        totalRevenue,
        todayRevenue,
        pendingVerifications,
        totalOrders: orders?.length || 0,
        totalProducts: products?.length || 0,
        totalServices: services?.length || 0,
      });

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