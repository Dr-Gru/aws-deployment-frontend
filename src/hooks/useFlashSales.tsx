import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface FlashSale {
  id: string;
  partner_id: string;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  discount_type: string;
  discount_value: number;
  stock_limit?: number;
  stock_remaining?: number;
  max_per_customer: number;
  is_featured: boolean;
  is_active: boolean;
  image_url?: string;
  position: number;
  status: string;
  currency: string;
  created_at: string;
  updated_at: string;
  partner?: {
    business_name: string;
    avatar_url?: string;
  };
  items?: FlashSaleItem[];
}

export interface FlashSaleItem {
  id: string;
  flash_sale_id: string;
  product_id?: string;
  service_id?: string;
  original_price: number;
  sale_price: number;
  quantity_sold: number;
  product?: {
    name: string;
    image_url?: string;
    category?: string;
  };
  service?: {
    name: string;
    image_url?: string;
    category?: string;
  };
}

export interface CreateFlashSaleData {
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  stock_limit?: number;
  max_per_customer?: number;
  is_featured?: boolean;
  image_url?: string;
  items: {
    product_id?: string;
    service_id?: string;
    original_price: number;
    sale_price: number;
  }[];
}

export const useFlashSales = () => {
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchFlashSales = async (partnerId?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('flash_sales')
        .select(`
          *,
          partner:profiles(business_name, avatar_url),
          items:flash_sale_items(
            *,
            product:products(name, image_url, category),
            service:services(name, image_url, category)
          )
        `)
        .order('position', { ascending: true });

      if (partnerId) {
        // For partner management, show all their sales (active and inactive)
        query = query.eq('partner_id', partnerId);
      } else {
        // For public view, only show active sales
        query = query.eq('is_active', true).eq('status', 'active');
      }

      const { data, error } = await query;

      if (error) throw error;
      
      // Use functional state update to avoid race conditions
      setFlashSales(prevSales => {
        const newSales = (data as any) || [];
        // If fetching for a specific partner, merge with existing public sales
        if (partnerId) {
          const publicSales = prevSales.filter(sale => sale.partner_id !== partnerId);
          return [...newSales, ...publicSales];
        }
        return newSales;
      });
    } catch (error) {
      console.error('Error fetching flash sales:', error);
      // Don't show error toast for failed flash sales - bad UX
      // Only log for debugging purposes
    } finally {
      setLoading(false);
    }
  };

  const createFlashSale = async (saleData: CreateFlashSaleData) => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to create flash sales',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const { items, ...flashSaleData } = saleData;
      
      // Create the flash sale with KES currency
      const { data: flashSale, error: saleError } = await supabase
        .from('flash_sales')
        .insert({
          ...flashSaleData,
          partner_id: user.id,
          stock_remaining: saleData.stock_limit,
          currency: 'KES', // Force KES currency
        })
        .select()
        .single();

      if (saleError) throw saleError;

      // Create flash sale items
      if (items.length > 0) {
        const saleItems = items.map(item => ({
          flash_sale_id: flashSale.id,
          ...item,
        }));

        const { error: itemsError } = await supabase
          .from('flash_sale_items')
          .insert(saleItems);

        if (itemsError) throw itemsError;
      }

      toast({
        title: 'Success',
        description: 'Flash sale created successfully',
      });

      // Refresh flash sales - fetch public sales first, then user's sales
      await fetchFlashSales(); // Refresh public flash sales first
      if (user.id) {
        await fetchFlashSales(user.id); // Then refresh user's sales
      }
      return true;
    } catch (error) {
      console.error('Error creating flash sale:', error);
      toast({
        title: 'Error',
        description: 'Failed to create flash sale',
        variant: 'destructive',
      });
      return false;
    }
  };

  const updateFlashSale = async (saleId: string, updates: Partial<FlashSale>) => {
    try {
      const { error } = await supabase
        .from('flash_sales')
        .update(updates)
        .eq('id', saleId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Flash sale updated successfully',
      });

      fetchFlashSales(user?.id);
      return true;
    } catch (error) {
      console.error('Error updating flash sale:', error);
      toast({
        title: 'Error',
        description: 'Failed to update flash sale',
        variant: 'destructive',
      });
      return false;
    }
  };

  const deleteFlashSale = async (saleId: string) => {
    try {
      const { error } = await supabase
        .from('flash_sales')
        .update({ is_active: false, status: 'cancelled' })
        .eq('id', saleId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Flash sale deleted successfully',
      });

      await fetchFlashSales(user?.id);
      return true;
    } catch (error) {
      console.error('Error cancelling flash sale:', error);
      toast({
        title: 'Error',
        description: 'Failed to cancel flash sale',
        variant: 'destructive',
      });
      return false;
    }
  };

  const getActiveFlashSales = useCallback(() => {
    const now = new Date();
    return flashSales.filter(sale => {
      const startDate = new Date(sale.start_date);
      const endDate = new Date(sale.end_date);
      return sale.is_active && 
             sale.status === 'active' && 
             startDate <= now && 
             endDate >= now;
    });
  }, [flashSales]);

  const getFeaturedFlashSales = useCallback(() => {
    return getActiveFlashSales().filter(sale => sale.is_featured);
  }, [getActiveFlashSales]);

  useEffect(() => {
    fetchFlashSales();
  }, []);

  return {
    flashSales,
    loading,
    fetchFlashSales,
    createFlashSale,
    updateFlashSale,
    deleteFlashSale,
    getActiveFlashSales,
    getFeaturedFlashSales,
  };
};