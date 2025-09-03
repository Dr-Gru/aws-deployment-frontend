import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  title?: string;
  product?: {
    name: string;
    image_url?: string;
    retailer_id: string;
  };
}

export interface EnhancedOrder {
  id: string;
  user_id: string;
  client_id?: string;
  retailer_id?: string;
  status: string;
  total_amount: number;
  currency: string;
  customer_email: string;
  customer_phone?: string;
  shipping_address?: any;
  notes?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  client_profile?: {
    full_name: string;
    email: string;
    phone?: string;
  } | null;
}

export const useEnhancedOrders = () => {
  const [orders, setOrders] = useState<EnhancedOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, userProfile } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              image_url,
              retailer_id
            )
          )
        `)
        .order('created_at', { ascending: false });

      // No filtering at the query level - we'll filter after fetching
      // to handle complex joins properly

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      // Transform and filter data based on user role
      let filteredData = data || [];

      if (userProfile?.role === 'retailer') {
        // Show orders containing products from this retailer
        filteredData = filteredData.filter(order => 
          order.order_items?.some((item: any) => 
            item.products?.retailer_id === user.id
          )
        );
      } else if (userProfile?.role === 'vendor') {
        // For vendors, get orders that have service appointments for this vendor
        const { data: vendorAppointments } = await supabase
          .from('service_appointments')
          .select('order_id')
          .eq('vendor_id', user.id);
        
        const orderIds = vendorAppointments?.map(va => va.order_id) || [];
        
        if (orderIds.length > 0) {
          filteredData = filteredData.filter(order => orderIds.includes(order.id));
        } else {
          filteredData = [];
        }
      } else if (userProfile?.role === 'client') {
        // Show orders made by this client
        filteredData = filteredData.filter(order => order.user_id === user.id);
      }
      // Admin sees all orders (no filtering needed)

      const transformedData = filteredData.map((order: any) => ({
        ...order,
        client_profile: null, // We'll fetch this separately if needed
      }));

      setOrders(transformedData);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, userProfile]);

  const updateOrderStatus = async (orderId: string, newStatus: string, notes?: string) => {
    try {
        const { error } = await supabase
          .from('orders')
          .update({ 
            status: newStatus as any, 
            updated_at: new Date().toISOString(),
            ...(notes && { notes })
          })
          .eq('id', orderId);

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Order updated",
        description: `Order status changed to ${newStatus.replace('_', ' ')}`,
      });

      // Refresh orders
      await fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  const getOrderById = async (orderId: string): Promise<EnhancedOrder | null> => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              image_url,
              retailer_id
            )
          )
        `)
        .eq('id', orderId)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return {
        ...data,
        client_profile: null, // We'll fetch this separately if needed
      };
    } catch (error) {
      console.error('Error fetching order:', error);
      return null;
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [fetchOrders, user]);

  return {
    orders,
    loading,
    fetchOrders,
    updateOrderStatus,
    getOrderById,
  };
};