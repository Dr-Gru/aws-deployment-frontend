import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  parent_id?: string;
  level: 1 | 2; // 1=Category, 2=Subcategory
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductCategoryFormData {
  name: string;
  description?: string;
  image_url?: string;
  parent_id?: string;
  level: 1 | 2;
  position: number;
  is_active: boolean;
}

export const useProductCategories = () => {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('product_categories_new')
        .select('*')
        .order('level')
        .order('position');

      if (error) throw error;
      setCategories((data || []) as ProductCategory[]);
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
      const slug = categoryData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      
      // Convert empty string parent_id to null for root categories
      const dataToInsert = {
        ...categoryData,
        slug,
        parent_id: categoryData.parent_id === '' ? null : categoryData.parent_id
      };
      
      const { data, error } = await supabase
        .from('product_categories_new')
        .insert([dataToInsert])
        .select()
        .single();

      if (error) throw error;

      await fetchCategories();
      toast({
        title: "Success",
        description: "Product category created successfully",
      });

      return data as ProductCategory;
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
      const updateData: any = { ...updates };
      if (updates.name) {
        updateData.slug = updates.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      }
      // Convert empty string parent_id to null for root categories
      if (updates.parent_id === '') {
        updateData.parent_id = null;
      }

      const { data, error } = await supabase
        .from('product_categories_new')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchCategories();
      toast({
        title: "Success",
        description: "Product category updated successfully",
      });

      return data as ProductCategory;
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
      const { error } = await supabase
        .from('product_categories_new')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchCategories();
      toast({
        title: "Success",
        description: "Product category deleted successfully",
      });

      return true;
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
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${folder}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('cms-assets')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('cms-assets')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      return null;
    }
  };

  const getCategoriesByLevel = (level: 1 | 2) => {
    return categories.filter(cat => cat.level === level && cat.is_active);
  };

  const getChildCategories = (parentId: string) => {
    return categories.filter(cat => cat.parent_id === parentId && cat.is_active);
  };

  const getRootCategories = () => {
    return categories.filter(cat => cat.level === 1 && cat.is_active);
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
    refetch: fetchCategories
  };
};