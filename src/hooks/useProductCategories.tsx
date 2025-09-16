import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { 
  productCategoryService, 
  ProductCategory, 
  ProductCategoryFormData 
} from '@/services/productCategoryService';

export const useProductCategories = () => {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await productCategoryService.getActiveCategories();
      if (response.success && response.data) {
        setCategories(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch categories');
      }
    } catch (error) {
      console.error('Error fetching product categories:', error);
      toast({
        title: "Error",
        description: "Failed to fetch product categories",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (categoryData: ProductCategoryFormData): Promise<ProductCategory | null> => {
    try {
      const response = await productCategoryService.createCategory(categoryData);
      
      if (response.success && response.data) {
        await fetchCategories();
        toast({
          title: "Success",
          description: "Product category created successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create category');
      }
    } catch (error) {
      console.error('Error creating product category:', error);
      toast({
        title: "Error",
        description: "Failed to create product category",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateCategory = async (id: string, updates: Partial<ProductCategoryFormData>): Promise<ProductCategory | null> => {
    try {
      const response = await productCategoryService.updateCategory(id, updates);
      
      if (response.success && response.data) {
        await fetchCategories();
        toast({
          title: "Success",
          description: "Product category updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update category');
      }
    } catch (error) {
      console.error('Error updating product category:', error);
      toast({
        title: "Error",
        description: "Failed to update product category",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteCategory = async (id: string): Promise<boolean> => {
    try {
      const response = await productCategoryService.deleteCategory(id);
      
      if (response.success) {
        await fetchCategories();
        toast({
          title: "Success",
          description: "Product category deleted successfully",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete category');
      }
    } catch (error) {
      console.error('Error deleting product category:', error);
      toast({
        title: "Error",
        description: "Failed to delete product category",
        variant: "destructive",
      });
      return false;
    }
  };

  const uploadImage = async (file: File, folder: string = 'product-categories'): Promise<string | null> => {
    try {
      return await productCategoryService.uploadImage(file, folder);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      });
      return null;
    }
  };

  const getCategoriesByLevel = (level: 1 | 2) => {
    return categories.filter(cat => cat.level === level && cat.isActive);
  };

  const getChildCategories = (parentId: string) => {
    return categories.filter(cat => cat.parentId === parentId && cat.isActive);
  };

  const getRootCategories = () => {
    return categories.filter(cat => cat.level === 1 && cat.isActive);
  };

  // Additional service methods
  const getCategoryById = async (id: string): Promise<ProductCategory | null> => {
    try {
      const response = await productCategoryService.getCategoryById(id);
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch category');
      }
    } catch (error) {
      console.error('Error fetching category by ID:', error);
      toast({
        title: "Error",
        description: "Failed to fetch category details",
        variant: "destructive",
      });
      return null;
    }
  };

  const getCategoryStats = async () => {
    try {
      const response = await productCategoryService.getCategoryStats();
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch stats');
      }
    } catch (error) {
      console.error('Error fetching category stats:', error);
      toast({
        title: "Error",
        description: "Failed to fetch category statistics",
        variant: "destructive",
      });
      return null;
    }
  };

  const fetchCategoriesByLevel = async (level: 1 | 2): Promise<ProductCategory[]> => {
    try {
      const response = await productCategoryService.getCategoriesByLevel(level);
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch categories by level');
      }
    } catch (error) {
      console.error('Error fetching categories by level:', error);
      toast({
        title: "Error",
        description: "Failed to fetch categories by level",
        variant: "destructive",
      });
      return [];
    }
  };

  const fetchChildCategories = async (parentId: string): Promise<ProductCategory[]> => {
    try {
      const response = await productCategoryService.getChildCategories(parentId);
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch child categories');
      }
    } catch (error) {
      console.error('Error fetching child categories:', error);
      toast({
        title: "Error",
        description: "Failed to fetch child categories",
        variant: "destructive",
      });
      return [];
    }
  };

  const fetchRootCategories = async (): Promise<ProductCategory[]> => {
    try {
      const response = await productCategoryService.getRootCategories();
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch root categories');
      }
    } catch (error) {
      console.error('Error fetching root categories:', error);
      toast({
        title: "Error",
        description: "Failed to fetch root categories",
        variant: "destructive",
      });
      return [];
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    createCategory,
    updateCategory,
    deleteCategory,
    uploadImage,
    getCategoriesByLevel,
    getChildCategories,
    getRootCategories,
    refetch: fetchCategories,
    // Additional service methods
    getCategoryById,
    getCategoryStats,
    fetchCategoriesByLevel,
    fetchChildCategories,
    fetchRootCategories,
  };
};