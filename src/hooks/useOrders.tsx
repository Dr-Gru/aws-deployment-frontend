import { useState, useCallback } from 'react';
import { dashboardService, Order, OrderItem } from '@/services/dashboardService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useCommissionFlow } from '@/hooks/useCommissionFlow';

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { triggerCommissionForOrder } = useCommissionFlow();

  const fetchOrders = useCallback(async () => {
    setLoading(true);

    try {
      const response = await dashboardService.getOrders(user?.id);
      
      if (response.success && response.data) {
        setOrders(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch orders');
      }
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
      const response = await dashboardService.getOrderById(orderId);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch order');
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      return null;
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string, notes?: string) => {
    try {
      const response = await dashboardService.updateOrderStatus(orderId, newStatus, notes);
      
      if (response.success) {
        // If order is being completed, trigger commission processing and send notifications
        if (newStatus === 'delivered' || newStatus === 'completed') {
          const order = orders.find(o => o.id === orderId);
          if (order && (order.retailer_id || order.vendor_id)) {
            const businessUserId = order.retailer_id || order.vendor_id;
            await triggerCommissionForOrder(orderId, order.total_amount, businessUserId);
          }

          // Note: Notification sending would need to be implemented via API endpoint
          // For now, we'll skip the notification part
        }

        toast({
          title: 'Success',
          description: 'Order status updated successfully',
        });

        fetchOrders();
        return true;
      } else {
        throw new Error(response.error || 'Failed to update order status');
      }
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