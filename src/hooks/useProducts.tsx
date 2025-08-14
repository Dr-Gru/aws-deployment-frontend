import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Product {
  id: string;
  retailer_id: string;
  name: string;
  description?: string;
  price: number;
  currency: string; // This will be ignored in favor of global currency
  category?: string;
  image_url?: string;
  stock_quantity: number;
  is_active: boolean;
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

  const fetchProducts = useCallback(async (retailerId?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (retailerId) {
        query = query.eq('retailer_id', retailerId);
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
          retailer_id: user.id,
        })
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

      // Refresh products list
      if (user) {
        fetchProducts(user.id);
      }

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
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', productId)
        .eq('retailer_id', user?.id);

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Success",
        description: "Product deleted successfully",
      });

      // Refresh products list
      if (user) {
        fetchProducts(user.id);
      }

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

  const getProductsByCategory = async (category: string) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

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
    // For authenticated users, fetch only their products
    // For public views, fetch all products
    if (user) {
      fetchProducts(user.id);
    } else {
      fetchProducts();
    }
  }, [user, fetchProducts]);

  return {
    products,
    loading,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
  };
};