import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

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
  const { user } = useAuth();

  const fetchDashboardStats = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get user profile to determine role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      const userRole = profile?.role;

      // Fetch products stats
      let productQuery = supabase.from('products').select('stock_quantity, is_active, price');
      
      if (userRole === 'retailer') {
        productQuery = productQuery.eq('retailer_id', user.id);
      } else if (userRole === 'manufacturer') {
        productQuery = productQuery.eq('manufacturer_id', user.id);
      }

      const { data: products } = await productQuery;

      // Calculate product stats
      const totalProducts = products?.length || 0;
      const activeProducts = products?.filter(p => p.is_active && p.stock_quantity > 0).length || 0;
      const lowStockProducts = products?.filter(p => p.stock_quantity > 0 && p.stock_quantity < 10).length || 0;
      const outOfStockProducts = products?.filter(p => p.stock_quantity === 0).length || 0;

      // Fetch orders stats based on role
      let ordersStats = { totalOrders: 0, pendingOrders: 0, completedOrders: 0, totalRevenue: 0, todayRevenue: 0 };
      
      if (userRole === 'retailer') {
        // Get orders containing products from this retailer
        const { data: orders } = await supabase
          .from('orders')
          .select(`
            id, total_amount, status, created_at,
            order_items!inner(
              product_id,
              products!inner(retailer_id)
            )
          `)
          .eq('order_items.products.retailer_id', user.id);

        const today = new Date().toISOString().split('T')[0];

        ordersStats = {
          totalOrders: orders?.length || 0,
          pendingOrders: orders?.filter(o => o.status === 'pending').length || 0,
          completedOrders: orders?.filter(o => o.status === 'delivered').length || 0,
          totalRevenue: orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0,
          todayRevenue: orders?.filter(o => o.created_at.startsWith(today))
            .reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0,
        };

      } else if (userRole === 'vendor') {
        // Get appointments for this vendor
        const { data: appointments } = await supabase
          .from('appointments')
          .select('id, total_amount, status, created_at')
          .eq('vendor_id', user.id);

        const today = new Date().toISOString().split('T')[0];

        ordersStats = {
          totalOrders: appointments?.length || 0,
          pendingOrders: appointments?.filter(a => a.status === 'pending').length || 0,
          completedOrders: appointments?.filter(a => a.status === 'completed').length || 0,
          totalRevenue: appointments?.reduce((sum, appt) => sum + (appt.total_amount || 0), 0) || 0,
          todayRevenue: appointments?.filter(a => a.created_at.startsWith(today))
            .reduce((sum, appt) => sum + (appt.total_amount || 0), 0) || 0,
        };
      }

      // Fetch restock requests stats
      let restockStats = {};
      if (userRole === 'retailer' || userRole === 'manufacturer') {
        const restockColumn = userRole === 'retailer' ? 'retailer_id' : 'manufacturer_id';
        const { data: restockRequests } = await supabase
          .from('restock_requests')
          .select('status')
          .eq(restockColumn, user.id);

        restockStats = {
          restockRequests: restockRequests?.length || 0,
          pendingRestockRequests: restockRequests?.filter(r => r.status === 'pending').length || 0,
        };
      }

      // For manufacturers, also get B2B orders
      if (userRole === 'manufacturer') {
        const { data: b2bOrders } = await supabase
          .from('b2b_orders')
          .select('total_amount, status, created_at')
          .eq('manufacturer_id', user.id);

        const today = new Date().toISOString().split('T')[0];

        ordersStats = {
          totalOrders: b2bOrders?.length || 0,
          pendingOrders: b2bOrders?.filter(o => o.status === 'pending').length || 0,
          completedOrders: b2bOrders?.filter(o => o.status === 'delivered').length || 0,
          totalRevenue: b2bOrders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0,
          todayRevenue: b2bOrders?.filter(o => o.created_at.startsWith(today))
            .reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0,
        };
      }

      setStats({
        totalProducts,
        activeProducts,
        lowStockProducts,
        outOfStockProducts,
        ...ordersStats,
        ...restockStats,
      });

    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  return {
    stats,
    loading,
    refetch: fetchDashboardStats,
  };
};