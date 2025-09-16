import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { manufacturerOrdersService, ManufacturerOrder, CreateManufacturerOrderData, UpdateManufacturerOrderData } from '@/services/manufacturerOrdersService';

// Re-export types from service for consistency
export type { ManufacturerOrder, CreateManufacturerOrderData, UpdateManufacturerOrderData } from '@/services/manufacturerOrdersService';

export const useManufacturerOrders = () => {
  const [orders, setOrders] = useState<ManufacturerOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { currency: defaultCurrency } = useGlobalCurrency();

  const fetchOrders = useCallback(async (filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    manufacturerId?: string;
    retailerId?: string;
  }) => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await manufacturerOrdersService.getMyOrders(1, 100, filters?.status);
      
      if (response.success) {
        setOrders(response.data.orders);
      } else {
        throw new Error(response.message || 'Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching manufacturer orders:', error);
      toast({
        title: "Error",
        description: "Failed to fetch manufacturer orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createOrder = async (payload: CreateManufacturerOrderPayload): Promise<ManufacturerOrder | null> => {
    try {
      const currency = payload.currency || defaultCurrency;
      const totalAmount = payload.items.reduce((sum, item) => 
        sum + (item.unit_price * item.quantity), 0
      );

      const orderItems: ManufacturerOrderItem[] = payload.items.map(item => ({
        product_id: item.product_id,
        product_name: item.product_name,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.unit_price * item.quantity,
      }));

      const { data: order, error: orderError } = await supabase
        .from('retailer_manufacturer_orders')
        .insert({
          retailer_id: user?.id,
          manufacturer_id: payload.manufacturer_id,
          items: orderItems as any,
          status: 'pending',
          total_amount: totalAmount,
          currency,
          notes: payload.notes,
        })
        .select()
        .single();

      if (orderError) {
        throw new Error(orderError.message);
      }

      toast({
        title: "Success",
        description: "Manufacturer order created successfully",
      });

      await fetchOrders();
      return order as any;
    } catch (error) {
      console.error('Error creating manufacturer order:', error);
      toast({
        title: "Error",
        description: "Failed to create manufacturer order",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    status: 'pending' | 'paid' | 'processing' | 'fulfilled' | 'cancelled',
    notes?: string
  ): Promise<boolean> => {
    try {
      const updateData: any = { status };
      if (notes) {
        updateData.notes = notes;
      }

      const { error } = await supabase
        .from('retailer_manufacturer_orders')
        .update(updateData)
        .eq('id', orderId);

      if (error) {
        throw new Error(error.message);
      }

      // If order is fulfilled and we're a manufacturer, we might want to update stock
      if (status === 'fulfilled') {
        const order = orders.find(o => o.id === orderId);
        if (order && Array.isArray(order.items)) {
          // Update product stock quantities for fulfilled items
          for (const item of order.items) {
            const { error: stockError } = await supabase
              .from('products')
              .update({
                stock_quantity: 0 // We'd need to calculate this properly
              })
              .eq('id', item.product_id)
              .eq('manufacturer_id', user?.id);
            
            if (stockError) {
              console.error('Error updating stock:', stockError);
            }
          }
        }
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

  const getOrdersByStatus = (status: string): ManufacturerOrder[] => {
    return orders.filter(order => order.status === status);
  };

  const getOrderStats = () => {
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      paid: orders.filter(o => o.status === 'paid').length,
      processing: orders.filter(o => o.status === 'processing').length,
      fulfilled: orders.filter(o => o.status === 'fulfilled').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      totalValue: orders
        .filter(o => o.status === 'fulfilled')
        .reduce((sum, o) => sum + o.total_amount, 0),
    };
  };

  const getManufacturerOrdersByRetailer = (retailerId: string): ManufacturerOrder[] => {
    return orders.filter(order => order.retailer_id === retailerId);
  };

  const getRetailerOrdersByManufacturer = (manufacturerId: string): ManufacturerOrder[] => {
    return orders.filter(order => order.manufacturer_id === manufacturerId);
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
    getManufacturerOrdersByRetailer,
    getRetailerOrdersByManufacturer,
  };
};