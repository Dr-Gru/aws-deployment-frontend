import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Product {
  id: string;
  retailer_id: string;
  manufacturer_id?: string;
  name: string;
  description?: string;
  price: number;
  currency: string; // This will be ignored in favor of global currency
  category?: string;
  image_url?: string;
  stock_quantity: number;
  is_active: boolean;
  created_by_role: 'manufacturer' | 'retailer' | 'vendor' | 'client' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface CreateProductData {
  name: string;
  description?: string;
  price: number;
  currency: string;
  category?: string;
  image_url?: string;
  stock_quantity: number;
}

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchProducts = useCallback(async (retailerId?: string, includeManufacturerProducts?: boolean) => {
    setLoading(true);
    try {
      let query = supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      // Role-based filtering: only show retailer/vendor products to clients
      // Unless specifically requesting manufacturer products for restock
      if (!includeManufacturerProducts) {
        query = query.in('created_by_role', ['retailer', 'vendor']);
      }

      if (retailerId) {
        // For retailer management, show all their products (active and inactive)
        query = query.eq('retailer_id', retailerId);
      } else {
        // For public view, only show active products
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array since we don't want to recreate this function

  const createProduct = async (productData: CreateProductData): Promise<Product | null> => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to create products",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .insert({
          ...productData,
          currency: 'KES', // Force KES currency
          retailer_id: user.id,
          // Note: created_by_role is set automatically by database trigger
        } as any) // Type assertion to bypass TypeScript until types refresh
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Success",
        description: "Product created successfully",
      });

      // Refresh products list
      fetchProducts(user.id);

      return data;
    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: "Error",
        description: "Failed to create product",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateProduct = async (productId: string, updates: Partial<CreateProductData>): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', productId)
        .eq('retailer_id', user?.id);

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Success",
        description: "Product updated successfully",
      });

      // Refresh products list with current user's ID to show their products including updated ones
      await fetchProducts(user?.id);

      return true;
    } catch (error) {
      console.error('Error updating product:', error);
      toast({
        title: "Error",
        description: "Failed to update product",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteProduct = async (productId: string): Promise<boolean> => {
    try {
      // Use soft delete - set is_active to false
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', productId)
        .or(`retailer_id.eq.${user?.id},manufacturer_id.eq.${user?.id}`);

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Success",
        description: "Product deleted successfully",
      });

      // Refresh products list with current user's ID to show their products including deleted ones
      await fetchProducts(user?.id);

      return true;
    } catch (error) {
      console.error('Error deleting product:', error);
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      });
      return false;
    }
  };

  const getProductsByCategory = async (category: string, includeManufacturerProducts?: boolean) => {
    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      // Role-based filtering: only show retailer/vendor products to clients
      if (!includeManufacturerProducts) {
        query = query.in('created_by_role', ['retailer', 'vendor']);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching products by category:', error);
      return [];
    }
  };

  useEffect(() => {
    // Always fetch all products for shop view
    // Only filter by user when specifically managing their own products
    fetchProducts();
  }, [fetchProducts]);

  // Add function to fetch manufacturer products for restock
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

  return {
    products,
    loading,
    fetchProducts,
    fetchManufacturerProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
  };
};