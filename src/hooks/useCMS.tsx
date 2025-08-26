import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Types for CMS data structures
export interface CMSBanner {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  mobile_image_url?: string;
  cta_text?: string;
  cta_link?: string;
  cta_text_2?: string;
  cta_link_2?: string;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSFeaturedItem {
  id: string;
  item_type: 'product' | 'service' | 'vendor' | 'retailer' | 'manufacturer';
  item_id: string;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSFooterContent {
  id: string;
  section_key: string;
  title: string;
  content: any;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSPageBanner {
  id: string;
  page_route: string;
  title: string;
  subtitle?: string;
  image_url: string;
  mobile_image_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSPopup {
  id: string;
  title: string;
  content: string;
  popup_type: 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement';
  target_pages: string[];
  start_date?: string;
  end_date?: string;
  max_displays_per_session: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSThemeSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  setting_type: 'color' | 'font_size' | 'spacing' | 'radius' | 'shadow' | 'mode';
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSCategoryBanner {
  id: string;
  category_slug: string;
  title: string;
  subtitle?: string;
  image_url: string;
  mobile_image_url?: string;
  cta_text?: string;
  cta_url?: string;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CMSCategory {
  id: string;
  category_type: 'service' | 'product';
  image_url: string;
  provider_count: number;
  position: number;
  is_active: boolean;
  category_id?: string;
  subcategory_id?: string;
  product_category_id?: string;
  product_subcategory_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CMSPromotionalCard {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  image_url: string;
  cta_text?: string;
  cta_link?: string;
  background_color: string;
  text_color: string;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useCMS = () => {
  const [banners, setBanners] = useState<CMSBanner[]>([]);
  const [featuredItems, setFeaturedItems] = useState<CMSFeaturedItem[]>([]);
  const [footerContent, setFooterContent] = useState<CMSFooterContent[]>([]);
  const [pageBanners, setPageBanners] = useState<CMSPageBanner[]>([]);
  const [popups, setPopups] = useState<CMSPopup[]>([]);
  const [themeSettings, setThemeSettings] = useState<CMSThemeSetting[]>([]);
  const [categoryBanners, setCategoryBanners] = useState<CMSCategoryBanner[]>([]);
  const [categories, setCategories] = useState<CMSCategory[]>([]);
  const [promotionalCards, setPromotionalCards] = useState<CMSPromotionalCard[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch all CMS data
  const fetchCMSData = async () => {
    try {
      setLoading(true);
      
      const [bannersRes, featuredRes, footerRes, pageRes, popupsRes, themeRes, categoriesRes, categoryBannersRes, promotionalCardsRes] = await Promise.all([
        supabase.from('cms_banners').select('*').order('position'),
        supabase.from('cms_featured_items').select('*').order('position'),
        supabase.from('cms_footer_content').select('*').order('position'),
        supabase.from('cms_page_banners').select('*').order('page_route'),
        supabase.from('cms_popups').select('*').order('created_at', { ascending: false }),
        supabase.from('cms_theme_settings').select('*').order('setting_key'),
        supabase.from('cms_categories').select('*').order('position'),
        supabase.from('cms_category_banners').select('*').order('position'),
        supabase.from('cms_promotional_cards').select('*').order('position')
      ]);

      if (bannersRes.error) throw bannersRes.error;
      if (featuredRes.error) throw featuredRes.error;
      if (footerRes.error) throw footerRes.error;
      if (pageRes.error) throw pageRes.error;
      if (popupsRes.error) throw popupsRes.error;
      if (themeRes.error) throw themeRes.error;
      if (categoriesRes.error) throw categoriesRes.error;
      if (categoryBannersRes.error) throw categoryBannersRes.error;
      if (promotionalCardsRes.error) throw promotionalCardsRes.error;

      setBanners(bannersRes.data || []);
      setFeaturedItems((featuredRes.data as CMSFeaturedItem[]) || []);
      setFooterContent(footerRes.data || []);
      setPageBanners(pageRes.data || []);
      setPopups((popupsRes.data as CMSPopup[]) || []);
      setThemeSettings((themeRes.data as CMSThemeSetting[]) || []);
      setCategories((categoriesRes.data as CMSCategory[]) || []);
      setCategoryBanners((categoryBannersRes.data as CMSCategoryBanner[]) || []);
      setPromotionalCards((promotionalCardsRes.data as CMSPromotionalCard[]) || []);
    } catch (error) {
      console.error('Error fetching CMS data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch CMS data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Banner management
  const createBanner = async (banner: Omit<CMSBanner, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('cms_banners')
        .insert(banner)
        .select()
        .single();

      if (error) throw error;

      setBanners(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Banner created successfully",
      });
      return data;
    } catch (error) {
      console.error('Error creating banner:', error);
      toast({
        title: "Error",
        description: "Failed to create banner",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateBanner = async (id: string, updates: Partial<CMSBanner>) => {
    try {
      const { data, error } = await supabase
        .from('cms_banners')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setBanners(prev => prev.map(item => item.id === id ? data : item));
      toast({
        title: "Success",
        description: "Banner updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error updating banner:', error);
      toast({
        title: "Error",
        description: "Failed to update banner",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteBanner = async (id: string) => {
    try {
      const { error } = await supabase
        .from('cms_banners')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setBanners(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Success",
        description: "Banner deleted successfully",
      });
      return true;
    } catch (error) {
      console.error('Error deleting banner:', error);
      toast({
        title: "Error",
        description: "Failed to delete banner",
        variant: "destructive",
      });
      return false;
    }
  };

  // Featured items management
  const addFeaturedItem = async (item: Omit<CMSFeaturedItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('cms_featured_items')
        .insert(item)
        .select()
        .single();

      if (error) throw error;

      setFeaturedItems(prev => [...prev, data as CMSFeaturedItem]);
      toast({
        title: "Success",
        description: "Item added to featured list",
      });
      return data;
    } catch (error) {
      console.error('Error adding featured item:', error);
      toast({
        title: "Error",
        description: "Failed to add featured item",
        variant: "destructive",
      });
      return null;
    }
  };

  const removeFeaturedItem = async (id: string) => {
    try {
      const { error } = await supabase
        .from('cms_featured_items')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setFeaturedItems(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Success",
        description: "Item removed from featured list",
      });
      return true;
    } catch (error) {
      console.error('Error removing featured item:', error);
      toast({
        title: "Error",
        description: "Failed to remove featured item",
        variant: "destructive",
      });
      return false;
    }
  };

  // Footer content management
  const updateFooterContent = async (sectionKey: string, updates: Partial<CMSFooterContent>) => {
    try {
      const { data, error } = await supabase
        .from('cms_footer_content')
        .update(updates)
        .eq('section_key', sectionKey)
        .select()
        .single();

      if (error) throw error;

      setFooterContent(prev => prev.map(item => item.section_key === sectionKey ? data : item));
      toast({
        title: "Success",
        description: "Footer content updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error updating footer content:', error);
      toast({
        title: "Error",
        description: "Failed to update footer content",
        variant: "destructive",
      });
      return null;
    }
  };

  // Page banner management
  const createPageBanner = async (banner: Omit<CMSPageBanner, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('cms_page_banners')
        .upsert(banner)
        .select()
        .single();

      if (error) throw error;

      setPageBanners(prev => {
        const existing = prev.find(p => p.page_route === banner.page_route);
        if (existing) {
          return prev.map(p => p.page_route === banner.page_route ? data : p);
        }
        return [...prev, data];
      });
      
      toast({
        title: "Success",
        description: "Page banner updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error creating page banner:', error);
      toast({
        title: "Error",
        description: "Failed to update page banner",
        variant: "destructive",
      });
      return null;
    }
  };

  // Popup management
  const createPopup = async (popup: Omit<CMSPopup, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('cms_popups')
        .insert(popup)
        .select()
        .single();

      if (error) throw error;

      setPopups(prev => [data as CMSPopup, ...prev]);
      toast({
        title: "Success",
        description: "Popup created successfully",
      });
      return data;
    } catch (error) {
      console.error('Error creating popup:', error);
      toast({
        title: "Error",
        description: "Failed to create popup",
        variant: "destructive",
      });
      return null;
    }
  };

  const updatePopup = async (id: string, updates: Partial<CMSPopup>) => {
    try {
      const { data, error } = await supabase
        .from('cms_popups')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setPopups(prev => prev.map(item => item.id === id ? data as CMSPopup : item));
      toast({
        title: "Success",
        description: "Popup updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error updating popup:', error);
      toast({
        title: "Error",
        description: "Failed to update popup",
        variant: "destructive",
      });
      return null;
    }
  };

  // Theme settings management
  const updateThemeSetting = async (settingKey: string, settingValue: string) => {
    try {
      const { data, error } = await supabase
        .from('cms_theme_settings')
        .update({ setting_value: settingValue })
        .eq('setting_key', settingKey)
        .select()
        .single();

      if (error) throw error;

      setThemeSettings(prev => prev.map(item => item.setting_key === settingKey ? data as CMSThemeSetting : item));
      toast({
        title: "Success",
        description: "Theme setting updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error updating theme setting:', error);
      toast({
        title: "Error",
        description: "Failed to update theme setting",
        variant: "destructive",
      });
      return null;
    }
  };

  // Image upload utility
  const uploadImage = async (file: File, folder: string = 'banners') => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${folder}/${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('cms-assets')
        .upload(fileName, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('cms-assets')
        .getPublicUrl(fileName);

      return publicUrl;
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

  useEffect(() => {
    fetchCMSData();
  }, []);

  // Category management
  const createCategory = async (category: Omit<CMSCategory, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      console.log('🔍 Creating category with data:', category);
      const { data, error } = await supabase
        .from('cms_categories')
        .insert(category)
        .select()
        .single();

      if (error) {
        console.error('🚨 Database error creating category:', error);
        throw error;
      }

      console.log('✅ Category created successfully:', data);
      setCategories(prev => [...prev, data as CMSCategory]);
      toast({
        title: "Success",
        description: "Category created successfully",
      });
      return data;
    } catch (error) {
      console.error('❌ Error creating category:', error);
      toast({
        title: "Error",
        description: "Failed to create category",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateCategory = async (id: string, updates: Partial<CMSCategory>) => {
    try {
      console.log('🔍 Updating category', id, 'with data:', updates);
      const { data, error } = await supabase
        .from('cms_categories')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('🚨 Database error updating category:', error);
        throw error;
      }

      console.log('✅ Category updated successfully:', data);
      setCategories(prev => prev.map(item => item.id === id ? data as CMSCategory : item));
      toast({
        title: "Success",
        description: "Category updated successfully",
      });
      return data;
    } catch (error) {
      console.error('❌ Error updating category:', error);
      toast({
        title: "Error",
        description: "Failed to update category",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('cms_categories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCategories(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Success",
        description: "Category deleted successfully",
      });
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

  const fetchCategoryBanners = useCallback(async (categorySlug: string) => {
    try {
      const { data, error } = await supabase
        .from('cms_category_banners')
        .select('*')
        .eq('is_active', true)
        .eq('category_slug', categorySlug)
        .order('position');

      if (error) {
        console.error('Error fetching category banners:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching category banners:', error);
      return [];
    }
  }, []);

  // Category Banner management
  const createCategoryBanner = async (bannerData: Omit<CMSCategoryBanner, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('cms_category_banners')
        .insert(bannerData)
        .select()
        .single();

      if (error) throw error;

      setCategoryBanners(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Category banner created successfully",
      });
      return data;
    } catch (error) {
      console.error('Error creating category banner:', error);
      toast({
        title: "Error",
        description: "Failed to create category banner",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateCategoryBanner = async (id: string, updates: Partial<CMSCategoryBanner>) => {
    try {
      const { data, error } = await supabase
        .from('cms_category_banners')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setCategoryBanners(prev => prev.map(item => item.id === id ? data : item));
      toast({
        title: "Success",
        description: "Category banner updated successfully",
      });
      return data;
    } catch (error) {
      console.error('Error updating category banner:', error);
      toast({
        title: "Error",
        description: "Failed to update category banner",
        variant: "destructive",
      });
      return null;
    }
  };

  const deleteCategoryBanner = async (id: string) => {
    try {
      const { error } = await supabase
        .from('cms_category_banners')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCategoryBanners(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Success",
        description: "Category banner deleted successfully",
      });
      return true;
    } catch (error) {
      console.error('Error deleting category banner:', error);
      toast({
        title: "Error",
        description: "Failed to delete category banner",
        variant: "destructive",
      });
      return false;
    }
  };

  // Fetch all category banners for admin management
  const fetchAllCategoryBanners = async () => {
    try {
      const { data, error } = await supabase
        .from('cms_category_banners')
        .select('*')
        .order('category_slug', { ascending: true })
        .order('position', { ascending: true });

      if (error) throw error;

      setCategoryBanners(data || []);
      return data || [];
    } catch (error) {
      console.error('Error fetching all category banners:', error);
      toast({
        title: "Error",
        description: "Failed to fetch category banners",
        variant: "destructive",
      });
      return [];
    }
  };

  return {
    // Data
    banners,
    featuredItems,
    footerContent,
    pageBanners,
    popups,
    themeSettings,
    categoryBanners,
    categories,
    promotionalCards,
    loading,
    
    // Methods
    fetchCMSData,
    fetchAllCategoryBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    addFeaturedItem,
    removeFeaturedItem,
    updateFooterContent,
    createPageBanner,
    createPopup,
    updatePopup,
    updateThemeSetting,
    uploadImage,
    fetchCategoryBanners,
    createCategoryBanner,
    updateCategoryBanner,
    deleteCategoryBanner,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};