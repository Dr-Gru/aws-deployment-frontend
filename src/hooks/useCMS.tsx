import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { 
  cmsService,
  CMSBanner,
  CMSFeaturedItem,
  CMSFooterContent,
  CMSPageBanner,
  CMSPopup,
  CMSThemeSetting,
  CMSCategoryBanner,
  CMSCategory,
  CMSPromotionalCard,
  CMSPage,
  CreateCMSBannerData,
  UpdateCMSBannerData,
  CreateCMSFeaturedItemData,
  UpdateCMSFeaturedItemData,
  CreateCMSFooterContentData,
  UpdateCMSFooterContentData,
  CreateCMSPageBannerData,
  UpdateCMSPageBannerData,
  CreateCMSPopupData,
  UpdateCMSPopupData,
  CreateCMSThemeSettingData,
  UpdateCMSThemeSettingData,
  CreateCMSCategoryBannerData,
  UpdateCMSCategoryBannerData,
  CreateCMSCategoryData,
  UpdateCMSCategoryData,
  CreateCMSPromotionalCardData,
  UpdateCMSPromotionalCardData,
  CreateCMSPageData,
  UpdateCMSPageData
} from '@/services/cmsService';

// Re-export types from service for backward compatibility
export type {
  CMSBanner,
  CMSFeaturedItem,
  CMSFooterContent,
  CMSPageBanner,
  CMSPopup,
  CMSThemeSetting,
  CMSCategoryBanner,
  CMSCategory,
  CMSPromotionalCard,
  CMSPage
} from '@/services/cmsService';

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
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch all CMS data
  const fetchCMSData = async () => {
    try {
      setLoading(true);
      
      const response = await cmsService.getAllCmsData();
      console.log('***response***', response)
      
      if (response.success) {
        setBanners(response.data.banners || []);
        setFeaturedItems(response.data.featuredItems || []);
        setFooterContent(response.data.footerContent || []);
        setPageBanners(response.data.pageBanners || []);
        setPopups(response.data.popups || []);
        setThemeSettings(response.data.themeSettings || []);
        setCategories(response.data.categories || []);
        setCategoryBanners(response.data.categoryBanners || []);
        setPromotionalCards(response.data.promotionalCards || []);
        setPages(response.data.pages || []);
      } else {
        throw new Error(response.error || 'Failed to fetch CMS data');
      }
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
  const createBanner = async (banner: CreateCMSBannerData) => {
    try {
      const response = await cmsService.createBanner(banner);

      if (response.success) {
        setBanners(prev => [...prev, response.data]);
        toast({
          title: "Success",
          description: "Banner created successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create banner');
      }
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

  const updateBanner = async (id: string, updates: UpdateCMSBannerData) => {
    try {
      const response = await cmsService.updateBanner(id, updates);

      if (response.success) {
        setBanners(prev => prev.map(item => item.id === id ? response.data : item));
        toast({
          title: "Success",
          description: "Banner updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update banner');
      }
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
      const response = await cmsService.deleteBanner(id);

      if (response.success) {
        setBanners(prev => prev.filter(item => item.id !== id));
        toast({
          title: "Success",
          description: "Banner deleted successfully",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete banner');
      }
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
  const addFeaturedItem = async (item: CreateCMSFeaturedItemData) => {
    try {
      const response = await cmsService.createFeaturedItem(item);

      if (response.success) {
        setFeaturedItems(prev => [...prev, response.data]);
        toast({
          title: "Success",
          description: "Item added to featured list",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to add featured item');
      }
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
      const response = await cmsService.deleteFeaturedItem(id);

      if (response.success) {
        setFeaturedItems(prev => prev.filter(item => item.id !== id));
        toast({
          title: "Success",
          description: "Item removed from featured list",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to remove featured item');
      }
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
  const updateFooterContent = async (sectionKey: string, updates: UpdateCMSFooterContentData) => {
    try {
      const response = await cmsService.updateFooterContent(sectionKey, updates);

      if (response.success) {
        setFooterContent(prev => prev.map(item => item.sectionKey === sectionKey ? response.data : item));
        toast({
          title: "Success",
          description: "Footer content updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update footer content');
      }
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

  // // Page banner management
  const createPageBanner = async (banner: CreateCMSPageBannerData) => {
    try {
      console.log('📝 Creating page banner with data:', banner);
      const response = await cmsService.createPageBanner(banner);

      if (response.success) {
        setPageBanners(prev => {
          const existing = prev.find(p => p.pageRoute === banner.pageRoute);
          if (existing) {
            return prev.map(p => p.pageRoute === banner.pageRoute ? response.data : p);
          }
          return [...prev, response.data];
        });
        
        toast({
          title: "Success",
          description: "Page banner updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update page banner');
      }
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

  const deletePageBanner = async (id: string) => {
    try {
      const response = await cmsService.deletePageBanner(id);

      if (response.success) {
        setPageBanners(prev => prev.filter(banner => banner.id !== id));
        toast({
          title: "Success",
          description: "Page banner deleted successfully",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete page banner');
      }
    } catch (error) {
      console.error('Error deleting page banner:', error);
      toast({
        title: "Error",
        description: "Failed to delete page banner",
        variant: "destructive",
      });
      return false;
    }
  };

  // Popup management
  const createPopup = async (popup: CreateCMSPopupData) => {
    try {
      const response = await cmsService.createPopup(popup);

      if (response.success) {
        setPopups(prev => [response.data, ...prev]);
        toast({
          title: "Success",
          description: "Popup created successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create popup');
      }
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

  const updatePopup = async (id: string, updates: UpdateCMSPopupData) => {
    try {
      const response = await cmsService.updatePopup(id, updates);

      if (response.success) {
        setPopups(prev => prev.map(item => item.id === id ? response.data : item));
        toast({
          title: "Success",
          description: "Popup updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update popup');
      }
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

  // // Theme settings management
  const updateThemeSetting = async (settingKey: string, settingValue: string) => {
    try {
      // Check if setting exists locally first
      const existingSetting = themeSettings.find(s => s.settingKey === settingKey);
      
      let response;
      if (existingSetting) {
        // Update existing setting
        response = await cmsService.updateThemeSetting(settingKey, settingValue);
      } else {
        // Create new setting with smart defaults
        const getSettingType = (key: string): 'color' | 'font_size' | 'spacing' | 'radius' | 'shadow' | 'mode' => {
          if (key.includes('color')) return 'color';
          if (key.includes('font') || key.includes('size')) return 'font_size';
          if (key.includes('radius')) return 'radius';
          if (key.includes('mode')) return 'mode';
          return 'color';
        };

        const createData: CreateCMSThemeSettingData = {
          settingKey,
          settingValue,
          settingType: getSettingType(settingKey),
          description: `Theme setting for ${settingKey}`,
          isActive: true
        };
        
        response = await cmsService.createThemeSetting(createData);
      }

      if (response.success) {
        setThemeSettings(prev => {
          const existing = prev.find(item => item.settingKey === settingKey);
          if (existing) {
            return prev.map(item => item.settingKey === settingKey ? response.data : item);
          } else {
            return [...prev, response.data];
          }
        });
        toast({
          title: "Success",
          description: "Theme setting updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update theme setting');
      }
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

  // // Image upload utility
  const uploadImage = async (file: File, folder: string = 'cms') => {
    try {
      const url = await cmsService.uploadImage(file, folder);
      return url;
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
  const createCategory = async (category: CreateCMSCategoryData) => {
    try {
      console.log('🔍 Creating category with data:', category);
      const response = await cmsService.createCategory(category);

      if (response.success) {
        console.log('✅ Category created successfully:', response.data);
        setCategories(prev => [...prev, response.data]);
        toast({
          title: "Success",
          description: "Category created successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create category');
      }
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

  const updateCategory = async (id: string, updates: UpdateCMSCategoryData) => {
    try {
      console.log('🔍 Updating category', id, 'with data:', updates);
      const response = await cmsService.updateCategory(id, updates);

      if (response.success) {
        console.log('✅ Category updated successfully:', response.data);
        setCategories(prev => prev.map(item => item.id === id ? response.data : item));
        toast({
          title: "Success",
          description: "Category updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update category');
      }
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
      const response = await cmsService.deleteCategory(id);

      if (response.success) {
        setCategories(prev => prev.filter(item => item.id !== id));
        toast({
          title: "Success",
          description: "Category deleted successfully",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete category');
      }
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
      const response = await cmsService.getCategoryBannersBySlug(categorySlug, true);

      if (response.success) {
        return response.data || [];
      } else {
        console.error('Error fetching category banners:', response.error);
        return [];
      }
    } catch (error) {
      console.error('Error fetching category banners:', error);
      return [];
    }
  }, []);

  // // Category Banner management
  const createCategoryBanner = async (bannerData: CreateCMSCategoryBannerData) => {
    try {
      const response = await cmsService.createCategoryBanner(bannerData);

      if (response.success) {
        setCategoryBanners(prev => [...prev, response.data]);
        toast({
          title: "Success",
          description: "Category banner created successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create category banner');
      }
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

  const updateCategoryBanner = async (id: string, updates: UpdateCMSCategoryBannerData) => {
    try {
      const response = await cmsService.updateCategoryBanner(id, updates);

      if (response.success) {
        setCategoryBanners(prev => prev.map(item => item.id === id ? response.data : item));
        toast({
          title: "Success",
          description: "Category banner updated successfully",
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update category banner');
      }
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
      const response = await cmsService.deleteCategoryBanner(id);

      if (response.success) {
        setCategoryBanners(prev => prev.filter(item => item.id !== id));
        toast({
          title: "Success",
          description: "Category banner deleted successfully",
        });
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete category banner');
      }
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

  // // Fetch all category banners for admin management
  const fetchAllCategoryBanners = async () => {
    try {
      const response = await cmsService.getAllCategoryBanners();

      if (response.success) {
        setCategoryBanners(response.data || []);
        return response.data || [];
      } else {
        throw new Error(response.error || 'Failed to fetch category banners');
      }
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
    pages,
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
    deletePageBanner,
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