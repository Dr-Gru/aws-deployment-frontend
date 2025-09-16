import { useState, useCallback } from 'react';
import { ordersService, Order, OrderItem } from '@/services';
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
      const response = await ordersService.getUserOrders();
      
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
  }, []);

  const getOrderById = async (orderId: string): Promise<Order | null> => {
    try {
      const response = await ordersService.getOrderById(orderId);
      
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
      const response = await ordersService.updateOrder(orderId, { 
        status: newStatus as 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunded' | 'disputed', 
        notes 
      });
      
      if (response.success) {
        // If order is being completed, trigger commission processing and send notifications
        if (newStatus === 'delivered' || newStatus === 'completed') {
          const order = orders.find(o => o.id === orderId);
          if (order && (order.retailerId || order.vendorId)) {
            const businessUserId = order.retailerId || order.vendorId;
            await triggerCommissionForOrder(orderId, order.totalAmount, businessUserId);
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

  const confirmOrder = async (orderId: string) => {
    try {
      const response = await ordersService.confirmOrder(orderId);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Order confirmed successfully',
        });
        fetchOrders();
        return true;
      } else {
        throw new Error(response.error || 'Failed to confirm order');
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      toast({
        title: 'Error',
        description: 'Failed to confirm order',
        variant: 'destructive',
      });
      return false;
    }
  };

  const completeOrder = async (orderId: string) => {
    try {
      const response = await ordersService.completeOrder(orderId);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Order completed successfully',
        });
        fetchOrders();
        return true;
      } else {
        throw new Error(response.error || 'Failed to complete order');
      }
    } catch (error) {
      console.error('Error completing order:', error);
      toast({
        title: 'Error',
        description: 'Failed to complete order',
        variant: 'destructive',
      });
      return false;
    }
  };

  const cancelOrder = async (orderId: string, reason: string) => {
    try {
      const response = await ordersService.cancelOrder(orderId, reason);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Order cancelled successfully',
        });
        fetchOrders();
        return true;
      } else {
        throw new Error(response.error || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast({
        title: 'Error',
        description: 'Failed to cancel order',
        variant: 'destructive',
      });
      return false;
    }
  };

  const disputeOrder = async (orderId: string, reason: string, evidence?: string) => {
    try {
      const response = await ordersService.disputeOrder(orderId, reason, evidence);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Order dispute submitted successfully',
        });
        fetchOrders();
        return true;
      } else {
        throw new Error(response.error || 'Failed to dispute order');
      }
    } catch (error) {
      console.error('Error disputing order:', error);
      toast({
        title: 'Error',
        description: 'Failed to dispute order',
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
    confirmOrder,
    completeOrder,
    cancelOrder,
    disputeOrder,
  };
};