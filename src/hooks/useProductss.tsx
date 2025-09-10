import { useState, useEffect, useCallback, useRef } from 'react';
import { productsService, Product, CreateProductData } from '@/services';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

// Product and CreateProductData interfaces are now imported from services

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);

  const fetchProducts = useCallback(async (retailerId?: string, includeManufacturerProducts?: boolean) => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    try {
      let response;

      if (retailerId) {
        // For retailer management, get user's products
        response = await productsService.getUserProducts();
      } else if (includeManufacturerProducts) {
        // For manufacturer products (restock scenario)
        response = await productsService.getManufacturerProducts();
      } else {
        // For public view, get all active products
        response = await productsService.getAllProducts(undefined, true);
      }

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
  }, []); // Empty dependency array to prevent infinite loops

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
      const response = await productsService.createProduct({
        ...productData,
        currency: 'KES', // Force KES currency
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to create product');
      }

      toast({
        title: "Success",
        description: "Product created successfully",
      });

      // Refresh products list
      fetchProducts(user.id);

      return response.data;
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
      const response = await productsService.updateProduct(productId, updates);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update product');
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
      const response = await productsService.deleteProduct(productId);

      if (!response.success) {
        throw new Error(response.error || 'Failed to delete product');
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
      const response = await productsService.getProductsByCategory(category);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch products by category');
      }

      // Filter based on manufacturer products if needed
      if (!includeManufacturerProducts) {
        return response.data.filter(product => 
          ['retailer', 'vendor'].includes(product.created_by_role)
        );
      }

      return response.data;
    } catch (error) {
      console.error('Error fetching products by category:', error);
      return [];
    }
  };

  useEffect(() => {
    // Only fetch products if we haven't fetched them yet to prevent infinite loops
    if (!hasFetchedRef.current) {
      fetchProducts();
    }
  }, []); // Empty dependency array to prevent infinite loops

  // Add function to fetch manufacturer products for restock
  const fetchManufacturerProducts = useCallback(async () => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;
    setLoading(true);
    try {
      const response = await productsService.getManufacturerProducts();

      if (response.success && response.data) {
        setProducts(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch manufacturer products');
      }
    } catch (error) {
      console.error('Error fetching manufacturer products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch manufacturer products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, []);

  // Update stock quantity
  const updateStockQuantity = async (productId: string, quantity: number): Promise<boolean> => {
    try {
      const response = await productsService.updateStockQuantity(productId, quantity);

      if (!response.success) {
        throw new Error(response.error || 'Failed to update stock quantity');
      }

      toast({
        title: "Success",
        description: "Stock quantity updated successfully",
      });

      // Refresh products list
      await fetchProducts(user?.id);

      return true;
    } catch (error) {
      console.error('Error updating stock quantity:', error);
      toast({
        title: "Error",
        description: "Failed to update stock quantity",
        variant: "destructive",
      });
      return false;
    }
  };

  // Search products
  const searchProducts = async (query: string): Promise<Product[]> => {
    try {
      const response = await productsService.searchProducts(query);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to search products');
      }

      return response.data;
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  };

  // Get low stock products
  const getLowStockProducts = async (threshold: number = 10): Promise<Product[]> => {
    try {
      const response = await productsService.getLowStockProducts(threshold);

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to fetch low stock products');
      }

      return response.data;
    } catch (error) {
      console.error('Error fetching low stock products:', error);
      return [];
    }
  };

  return {
    products,
    loading,
    fetchProducts,
    fetchManufacturerProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
    updateStockQuantity,
    searchProducts,
    getLowStockProducts,
  };
};