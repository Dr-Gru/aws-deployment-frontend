import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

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
        .eq("id", orderId)
        .single();

      if (user) {
        query = query.eq("user_id", user.id).or("user_id.is.null");
      } else {
        query = query.is("user_id", null);
      }

      const { data, error } = await query;

      if (error) throw new Error(error.message);

      return data;
    } catch (error) {
      console.error("Error fetching order:", error);
      return null;
    }
  };

  return {
    orders,
    loading,
    fetchOrders,
    getOrderById,
  };
};