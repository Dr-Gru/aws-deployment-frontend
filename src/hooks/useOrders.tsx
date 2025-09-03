import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useCommissionFlow } from '@/hooks/useCommissionFlow';

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: {
    name: string;
    image_url?: string;
    retailer_id: string;
  };
}

export interface Order {
  id: string;
  user_id: string | null;
  retailer_id?: string;
  vendor_id?: string;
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
}

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { triggerCommissionForOrder } = useCommissionFlow();

  const fetchOrders = useCallback(async () => {
    setLoading(true);

    try {
      let query = supabase
        .from("orders")
        .select(
          `
          *,
          order_items (
            *,
            products (
              name,
              image_url,
              retailer_id
            )
          )
        `
        )
        .order("created_at", { ascending: false });

      if (user) {
        query = query.or(`user_id.eq.${user.id},user_id.is.null`);
      } else {
        query = query.is("user_id", null);
      }

      const { data, error } = await query;

      if (error) throw new Error(error.message);

      setOrders(data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getOrderById = async (orderId: string): Promise<Order | null> => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          order_items (
            *,
            products (
              name,
              image_url,
              retailer_id
            )
          )
        `
        )
        .eq("id", orderId)
        .single();

      if (error) throw new Error(error.message);

      return data;
    } catch (error) {
      console.error("Error fetching order:", error);
      return null;
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string, notes?: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: newStatus as any, 
          notes: notes || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      // If order is being completed, trigger commission processing and send notifications
      if (newStatus === 'delivered' || newStatus === 'completed') {
        const order = orders.find(o => o.id === orderId);
        if (order && (order.retailer_id || order.vendor_id)) {
          const businessUserId = order.retailer_id || order.vendor_id;
          await triggerCommissionForOrder(orderId, order.total_amount, businessUserId);
        }

        // Send status update notifications
        try {
          await supabase.functions.invoke('comprehensive-notifications', {
            body: {
              type: 'order_status_update',
              orderId: orderId,
              payload: {
                new_status: newStatus,
                notes: notes,
                dashboardUrl: 'https://urembo.co.ke/dashboard'
              }
            }
          });
        } catch (notificationError) {
          console.error('Failed to send status update notifications:', notificationError);
        }
      }

      toast({
        title: 'Success',
        description: 'Order status updated successfully',
      });

      fetchOrders();
      return true;
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update order status',
        variant: 'destructive',
      });
      return false;
    }
  };

  return {
    orders,
    loading,
    fetchOrders,
    getOrderById,
    updateOrderStatus,
  };
};