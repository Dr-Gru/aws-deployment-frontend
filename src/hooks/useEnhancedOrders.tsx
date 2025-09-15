import { useState, useCallback, useEffect } from 'react';
import { ordersService } from '@/services/ordersService';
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
      // Use backend API to fetch orders
      const response = await ordersService.getUserOrders();

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch orders');
      }

      // Transform data to match frontend interface
      const transformedData = (response.data || []).map((order: any) => ({
        id: order.id,
        user_id: order.userId,
        client_id: order.clientId,
        retailer_id: order.retailerId,
        vendor_id: order.vendorId,
        manufacturer_id: order.manufacturerId,
        service_id: order.serviceId,
        service_type: order.serviceType,
        status: order.status,
        status_enhanced: order.statusEnhanced,
        total_amount: order.totalAmount,
        currency: order.currency,
        customer_email: order.customerEmail,
        customer_phone: order.customerPhone,
        shipping_address: order.shippingAddress,
        notes: order.notes,
        escrow_amount: order.escrowAmount,
        escrow_status: order.escrowStatus,
        commission_amount: order.commissionAmount,
        commission_rate: order.commissionRate,
        confirmed_at: order.confirmedAt,
        completed_at: order.completedAt,
        completion_confirmed_at: order.completionConfirmedAt,
        disputed_at: order.disputedAt,
        auto_release_at: order.autoReleaseAt,
        created_at: order.createdAt,
        updated_at: order.updatedAt,
        order_items: order.orderItems?.map((item: any) => ({
          id: item.id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          total_price: item.totalPrice,
          currency: item.currency,
          title: item.title,
          type: item.type,
          ref_id: item.refId,
          subtotal: item.subtotal,
          created_at: item.createdAt,
          updated_at: item.updatedAt,
          product: item.product ? {
            name: item.product.name,
            image_url: item.product.imageUrl,
            retailer_id: item.product.retailerId,
          } : null,
        })) || [],
        client_profile: order.user ? {
          full_name: order.user.fullName,
          email: order.user.email,
          phone: order.user.phone,
        } : null,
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
      const response = await ordersService.updateOrder(orderId, {
        status: newStatus as any,
        notes: notes,
      });

      if (!response.success) {
        throw new Error(response.error || 'Failed to update order');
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
      const response = await ordersService.getOrderById(orderId);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch order');
      }

      const order = response.data;

      // Transform data to match frontend interface
      return {
        id: order.id,
        user_id: order.userId,
        client_id: order.clientId,
        retailer_id: order.retailerId,
        vendor_id: order.vendorId,
        manufacturer_id: order.manufacturerId,
        service_id: order.serviceId,
        service_type: order.serviceType,
        status: order.status,
        status_enhanced: order.statusEnhanced,
        total_amount: order.totalAmount,
        currency: order.currency,
        customer_email: order.customerEmail,
        customer_phone: order.customerPhone,
        shipping_address: order.shippingAddress,
        notes: order.notes,
        escrow_amount: order.escrowAmount,
        escrow_status: order.escrowStatus,
        commission_amount: order.commissionAmount,
        commission_rate: order.commissionRate,
        confirmed_at: order.confirmedAt,
        completed_at: order.completedAt,
        completion_confirmed_at: order.completionConfirmedAt,
        disputed_at: order.disputedAt,
        auto_release_at: order.autoReleaseAt,
        created_at: order.createdAt,
        updated_at: order.updatedAt,
        order_items: order.orderItems?.map((item: any) => ({
          id: item.id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          total_price: item.totalPrice,
          currency: item.currency,
          title: item.title,
          type: item.type,
          ref_id: item.refId,
          subtotal: item.subtotal,
          created_at: item.createdAt,
          updated_at: item.updatedAt,
          product: item.product ? {
            name: item.product.name,
            image_url: item.product.imageUrl,
            retailer_id: item.product.retailerId,
          } : null,
        })) || [],
        client_profile: order.user ? {
          full_name: order.user.fullName,
          email: order.user.email,
          phone: order.user.phone,
        } : null,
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