import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import type { Product } from './useProducts';

export const useRoleBasedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Fetch products visible to clients (only retailer/vendor products)
  const fetchClientProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .in('created_by_role', ['retailer', 'vendor'])
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching client products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch products for retailer restock flow (only manufacturer products)
  const fetchManufacturerProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('created_by_role', 'manufacturer')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching manufacturer products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch manufacturer products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch products owned by current user (manufacturer/retailer/vendor)
  const fetchMyProducts = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .or(`manufacturer_id.eq.${user.id},retailer_id.eq.${user.id}`)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching my products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch your products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch products by category with role-based filtering
  const fetchProductsByCategory = useCallback(async (category: string, forClientView: boolean = true) => {
    setLoading(true);
    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      // Role-based filtering
      if (forClientView) {
        query = query.in('created_by_role', ['retailer', 'vendor']);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products by category:', error);
      toast({
        title: "Error",
        description: "Failed to fetch products by category",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    products,
    loading,
    fetchClientProducts,
    fetchManufacturerProducts,
    fetchMyProducts,
    fetchProductsByCategory,
  };
};