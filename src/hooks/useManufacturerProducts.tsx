import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface ManufacturerProduct {
  id: string;
  retailer_id: string;
  manufacturer_id?: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  category?: string;
  subcategory?: string; // Added subcategory field
  image_url?: string;
  stock_quantity: number;
  is_active: boolean;
  qc_status: 'pending' | 'passed' | 'rejected';
  sku?: string;
  tags?: string[];
  created_by_role: 'manufacturer' | 'retailer' | 'vendor' | 'client' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface ProductCategory {
  id: string;
  manufacturer_id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BulkPriceUpdate {
  product_ids: string[];
  update_type: 'percentage' | 'fixed';
  value: number;
}

export const useManufacturerProducts = () => {
  const [products, setProducts] = useState<ManufacturerProduct[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchProducts = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch products where user is either manufacturer or retailer
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .or(`manufacturer_id.eq.${user.id},retailer_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts((data as ManufacturerProduct[]) || []);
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
  }, [user]);

  const fetchCategories = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('product_categories')
        .select('*')
        .eq('manufacturer_id', user.id)
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Error",
        description: "Failed to fetch categories",
        variant: "destructive",
      });
    }
  }, [user]);

  const createCategory = async (name: string, description?: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('product_categories')
        .insert({
          manufacturer_id: user.id,
          name,
          description,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category created successfully",
      });

      fetchCategories();
      return data;
    } catch (error) {
      console.error('Error creating category:', error);
      toast({
        title: "Error",
        description: "Failed to create category",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateCategory = async (id: string, name: string, description?: string) => {
    try {
      const { error } = await supabase
        .from('product_categories')
        .update({ name, description })
        .eq('id', id)
        .eq('manufacturer_id', user?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category updated successfully",
      });

      fetchCategories();
      return true;
    } catch (error) {
      console.error('Error updating category:', error);
      toast({
        title: "Error",
        description: "Failed to update category",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('product_categories')
        .update({ is_active: false })
        .eq('id', id)
        .eq('manufacturer_id', user?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category deleted successfully",
      });

      fetchCategories();
      return true;
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive",
      });
      return false;
    }
  };

  const bulkUpdatePrices = async ({ product_ids, update_type, value }: BulkPriceUpdate) => {
    try {
      const updates = products
        .filter(p => product_ids.includes(p.id))
        .map(product => {
          let newPrice: number;
          if (update_type === 'percentage') {
            newPrice = product.price * (1 + value / 100);
          } else {
            newPrice = product.price + value;
          }
          
          return supabase
            .from('products')
            .update({ price: Math.max(0, newPrice) })
            .eq('id', product.id)
            .eq('manufacturer_id', user?.id);
        });

      await Promise.all(updates);

      toast({
        title: "Success",
        description: `Updated prices for ${product_ids.length} products`,
      });

      fetchProducts();
      return true;
    } catch (error) {
      console.error('Error updating prices:', error);
      toast({
        title: "Error",
        description: "Failed to update prices",
        variant: "destructive",
      });
      return false;
    }
  };

  const bulkUpdateStock = async (updates: { product_id: string; stock_quantity: number }[]) => {
    try {
      const stockUpdates = updates.map(({ product_id, stock_quantity }) =>
        supabase
          .from('products')
          .update({ stock_quantity })
          .eq('id', product_id)
          .eq('manufacturer_id', user?.id)
      );

      await Promise.all(stockUpdates);

      toast({
        title: "Success",
        description: `Updated stock for ${updates.length} products`,
      });

      fetchProducts();
      return true;
    } catch (error) {
      console.error('Error updating stock:', error);
      toast({
        title: "Error",
        description: "Failed to update stock",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateQCStatus = async (productId: string, qc_status: 'pending' | 'passed' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ qc_status })
        .eq('id', productId)
        .eq('manufacturer_id', user?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "QC status updated successfully",
      });

      fetchProducts();
      return true;
    } catch (error) {
      console.error('Error updating QC status:', error);
      toast({
        title: "Error",
        description: "Failed to update QC status",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateProduct = async (productId: string, updates: Partial<ManufacturerProduct>) => {
    try {
      console.log('=== QC UPDATE DEBUG ===');
      console.log('Product ID:', productId);
      console.log('Updates being sent:', updates);
      console.log('User ID:', user?.id);
      
      // First, let's check what product we're trying to update
      const { data: currentProduct } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();
      
      console.log('Current product in DB:', currentProduct);
      
      // Update the product and return the updated data - check both manufacturer_id and retailer_id
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', productId)
        .or(`manufacturer_id.eq.${user?.id},retailer_id.eq.${user?.id}`)
        .select()
        .single();

      console.log('Update result:', { data, error });

      if (error) {
        console.error('Product update error:', error);
        throw error;
      }

      console.log('Product updated successfully:', data);

      toast({
        title: "Success",
        description: "Product updated successfully",
      });

      fetchProducts();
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

  const deleteProduct = async (productId: string) => {
    try {
      // Soft delete - set is_active to false
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', productId)
        .or(`manufacturer_id.eq.${user?.id},retailer_id.eq.${user?.id}`);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Product deleted successfully",
      });

      fetchProducts();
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

  const generateCSVTemplate = () => {
    const headers = [
      'Product Name',
      'SKU',
      'Price',
      'Stock',
      'Description',
      'Product Category',
      'Product Sub-Category',
      'Images URL',
      'QC Required (Yes/No)',
      'Tags (comma-separated)'
    ];

    const csvContent = headers.join(',') + '\n' +
      'Sample Product,SAMPLE-001,29.99,100,"Sample product description","Electronics","Mobile Phones",https://example.com/image.jpg,Yes,"tag1,tag2,tag3"';

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'product_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (user) {
      fetchProducts();
      fetchCategories();
    }
  }, [user, fetchProducts, fetchCategories]);

  return {
    products,
    categories,
    loading,
    fetchProducts,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    bulkUpdatePrices,
    bulkUpdateStock,
    updateQCStatus,
    updateProduct,
    deleteProduct,
    generateCSVTemplate,
  };
};