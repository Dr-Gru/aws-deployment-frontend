import { useState, useEffect, useCallback, useRef } from 'react';
import { productsService, Product, ProductCategory, BulkPriceUpdate } from '@/services';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

// Interfaces are now imported from services

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, userProfile } = useAuth();
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);

  const fetchProducts = useCallback(async () => {
    if (!user || fetchingRef.current) return;
    
    fetchingRef.current = true;
    setLoading(true);
    try {
      const response = await productsService.getUserProducts();

      if (response.success && response.data) {
        setProducts(response.data);
        hasFetchedRef.current = true;
      } else {
        throw new Error(response.error || 'Failed to fetch products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [user]); // Include user dependency

  const fetchCategories = useCallback(async () => {
    if (!user) return;

    try {
      const response = await productsService.getProductCategories();

      if (response.success && response.data) {
        setCategories(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch categories');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Error",
        description: "Failed to fetch categories",
        variant: "destructive",
      });
    }
  }, [user]); // Include user dependency

  const createCategory = async (name: string, description?: string) => {
    if (!user) return null;

    try {
      const response = await productsService.createProductCategory(name, description);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to create category');
      }

      toast({
        title: "Success",
        description: "Category created successfully",
      });

      fetchCategories();
      return response.data;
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
      const response = await productsService.updateProductCategory(id, name, description);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update category');
      }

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
      const response = await productsService.deleteProductCategory(id);

      if (!response.success) {
        throw new Error(response.error || 'Failed to delete category');
      }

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

  const bulkUpdatePrices = async ({ productIds, updateType, value }: BulkPriceUpdate) => {
    try {
      const response = await productsService.bulkUpdatePrices({ productIds, updateType, value });

      if (!response.success) {
        throw new Error(response.error || 'Failed to update prices');
      }

      toast({
        title: "Success",
        description: `Updated prices for ${productIds.length} products`,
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

  const bulkUpdateIndividualPrices = async (updates: { productId: string; newPrice: number }[]) => {
    try {
      const response = await productsService.bulkUpdateIndividualPrices(updates);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update prices');
      }

      toast({
        title: "Success",
        description: `Updated prices for ${updates.length} products`,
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

  const bulkUpdateStock = async (updates: { productId: string; stockQuantity: number }[]) => {
    try {
      const response = await productsService.bulkUpdateStock(updates);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update stock');
      }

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

  const bulkUpdateIndividualStock = async (updates: { productId: string; newStock: number }[]) => {
    try {
      const response = await productsService.bulkUpdateIndividualStock(updates);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update stock');
      }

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
      const response = await productsService.updateQcStatus(productId, qc_status);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update QC status');
      }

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

  const updateProduct = async (productId: string, updates: Partial<Product>) => {
    try {
      const response = await productsService.updateProduct(productId, updates);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update product');
      }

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
      const response = await productsService.deleteProduct(productId);

      if (!response.success) {
        throw new Error(response.error || 'Failed to delete product');
      }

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
      'Tags (comma-separated)'
    ];

    // Only include QC Status for manufacturers
    if (userProfile?.role === 'manufacturer') {
      headers.splice(5, 0, 'QC Status (pending/passed)');
    }

    const sampleData = [
      'Sample Product',
      'SAMPLE-001',
      '29.99',
      '100',
      '"Sample product description"',
      '"tag1,tag2,tag3"'
    ];

    // Only include QC Status sample data for manufacturers
    if (userProfile?.role === 'manufacturer') {
      sampleData.splice(5, 0, 'passed');
    }

    const csvContent = headers.join(',') + '\n' + sampleData.join(',');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'product_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (user && !hasFetchedRef.current) {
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
    bulkUpdateIndividualPrices,
    bulkUpdateStock,
    bulkUpdateIndividualStock,
    updateQCStatus,
    updateProduct,
    deleteProduct,
    generateCSVTemplate,
    getProductsByCategoryId: productsService.getProductsByCategoryId,
  };
};