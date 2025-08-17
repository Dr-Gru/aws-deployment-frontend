import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

export interface OrderItem {
  id: string;
  order_id: string;
  type: 'product' | 'service';
  ref_id: string; // product_id or service_id
  title: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  currency: string;
  product?: {
    name: string;
    image_url?: string;
    retailer_id: string;
  };
  service?: {
    name: string;
    vendor_id: string;
    duration_minutes: number;
  };
}

export interface Order {
  id: string;
  user_id?: string;
  client_id?: string;
  retailer_id?: string;
  total_amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  customer_email: string;
  customer_phone?: string;
  shipping_address?: any;
  notes?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface CreateOrderPayload {
  items: {
    type: 'product' | 'service';
    ref_id: string;
    title: string;
    quantity: number;
    unit_price: number;
  }[];
  customer_email: string;
  customer_phone?: string;
  shipping_address?: any;
  notes?: string;
  currency?: string;
}

export const useEnhancedOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { currency: defaultCurrency } = useGlobalCurrency();

  const fetchOrders = useCallback(async (filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    retailerId?: string;
  }) => {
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
            ),
            services (
              name,
              vendor_id,
              duration_minutes
            )
          )
        `)
        .order('created_at', { ascending: false });

      // Apply filters based on user role
      const userProfile = user;
      if (userProfile) {
        // Role-based filtering will be handled by RLS policies
        if (filters?.status) {
          query = query.eq('status', filters.status as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled');
        }
        if (filters?.dateFrom) {
          query = query.gte('created_at', filters.dateFrom);
        }
        if (filters?.dateTo) {
          query = query.lte('created_at', filters.dateTo);
        }
        if (filters?.retailerId) {
          query = query.eq('retailer_id', filters.retailerId);
        }
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      setOrders((data || []) as Order[]);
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
  }, [user]);

  const createOrder = async (payload: CreateOrderPayload): Promise<Order | null> => {
    try {
      const currency = payload.currency || defaultCurrency;
      const totalAmount = payload.items.reduce((sum, item) => 
        sum + (item.unit_price * item.quantity), 0
      );

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id,
          client_id: user?.id,
          total_amount: totalAmount,
          currency,
          status: 'pending',
          customer_email: payload.customer_email,
          customer_phone: payload.customer_phone,
          shipping_address: payload.shipping_address,
          notes: payload.notes,
        })
        .select()
        .single();

      if (orderError) {
        throw new Error(orderError.message);
      }

      // Create order items
      const orderItems = payload.items.map(item => ({
        order_id: order.id,
        type: item.type,
        ref_id: item.ref_id,
        product_id: item.type === 'product' ? item.ref_id : null,
        title: item.title,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.unit_price * item.quantity,
        subtotal: item.unit_price * item.quantity,
        currency,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        throw new Error(itemsError.message);
      }

      toast({
        title: "Success",
        description: "Order created successfully",
      });

      await fetchOrders();
      return order as Order;
    } catch (error) {
      console.error('Error creating order:', error);
      toast({
        title: "Error",
        description: "Failed to create order",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateOrderStatus = async (
    orderId: string, 
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Success",
        description: "Order status updated successfully",
      });

      await fetchOrders();
      return true;
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
      return false;
    }
  };

  const getOrdersByStatus = (status: string): Order[] => {
    return orders.filter(order => order.status === status);
  };

  const getOrderStats = () => {
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total_amount, 0),
    };
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user, fetchOrders]);

  return {
    orders,
    loading,
    fetchOrders,
    createOrder,
    updateOrderStatus,
    getOrdersByStatus,
    getOrderStats,
  };
};