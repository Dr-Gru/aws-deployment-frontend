import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export interface B2BOrder {
  id: string;
  order_number: string;
  retailer_id: string;
  manufacturer_id: string;
  status: 'pending' | 'approved' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  currency: string;
  shipping_cost: number;
  discount_amount: number;
  payment_terms: string;
  expected_delivery_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  manufacturer_name?: string;
  manufacturer_email?: string;
}

export interface B2BOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  discount_percentage: number;
  product_name?: string;
  product_image_url?: string;
}

export const useB2BOrders = () => {
  const [orders, setOrders] = useState<B2BOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchB2BOrders = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Note: Using raw SQL query approach since types aren't updated yet
      // In production, this would use proper Supabase client methods
      
      // Mock data for demonstration - in production this would fetch from b2b_orders table
      const mockOrders: B2BOrder[] = [
        {
          id: '1',
          order_number: 'B2B-20250101-0001',
          retailer_id: user.id,
          manufacturer_id: 'mfg-123',
          status: 'pending',
          total_amount: 1250.00,
          currency: 'USD',
          shipping_cost: 50.00,
          discount_amount: 125.00,
          payment_terms: 'net_30',
          notes: 'Restock order for electronics',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          manufacturer_name: 'TechCorp Manufacturing',
          manufacturer_email: 'orders@techcorp.com'
        }
      ];
      
      setOrders(mockOrders);
    } catch (error) {
      console.error('Error fetching B2B orders:', error);
      toast({
        title: 'Error',
        description: 'Failed to load B2B orders',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getOrderItems = async (orderId: string): Promise<B2BOrderItem[]> => {
    try {
      // Mock data for demonstration
      const mockItems: B2BOrderItem[] = [
        {
          id: '1',
          order_id: orderId,
          product_id: 'prod-123',
          quantity: 10,
          unit_price: 100.00,
          total_price: 1000.00,
          discount_percentage: 10,
          product_name: 'Wireless Headphones',
          product_image_url: '/placeholder.svg'
        }
      ];
      
      return mockItems;
    } catch (error) {
      console.error('Error fetching order items:', error);
      return [];
    }
  };

  const updateOrderStatus = async (orderId: string, status: B2BOrder['status']) => {
    try {
      // In production, this would update the b2b_orders table
      setOrders(orders.map(order => 
        order.id === orderId 
          ? { ...order, status, updated_at: new Date().toISOString() }
          : order
      ));
      
      toast({
        title: 'Order Updated',
        description: `Order status updated to ${status}`,
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update order status',
        variant: 'destructive',
      });
    }
  };

  useEffect(() => {
    if (user) {
      fetchB2BOrders();
    }
  }, [user]);

  return {
    orders,
    loading,
    fetchB2BOrders,
    getOrderItems,
    updateOrderStatus,
  };
};