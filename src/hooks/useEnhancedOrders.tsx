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
  status: 'pending' | 'pending_confirmation' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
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
  };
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
          ),
          profiles!orders_user_id_fkey (
            full_name,
            email,
            phone
          )
        `)
        .order('created_at', { ascending: false });

      // Filter based on user role
      if (userProfile?.role === 'retailer') {
        // Show orders for products from this retailer
        query = query.or(`retailer_id.eq.${user.id},order_items.products.retailer_id.eq.${user.id}`);
      } else if (userProfile?.role === 'client') {
        // Show orders made by this client
        query = query.eq('user_id', user.id);
      } else if (userProfile?.role === 'admin') {
        // Show all orders for admin
      } else {
        // For other roles, show orders they created
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      // Transform data to match expected structure
      const transformedData = (data || []).map((order: any) => ({
        ...order,
        client_profile: order.profiles || null,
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

  const updateOrderStatus = async (orderId: string, newStatus: EnhancedOrder['status'], notes?: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: newStatus, 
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
          ),
          profiles!orders_user_id_fkey (
            full_name,
            email,
            phone
          )
        `)
        .eq('id', orderId)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return {
        ...data,
        client_profile: data.profiles || null,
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