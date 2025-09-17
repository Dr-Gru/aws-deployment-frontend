import { apiClient, ApiResponse } from '@/lib/api';

// Types for CMS data structures (converted to camelCase)
export interface CMSBanner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  ctaText?: string;
  ctaLink?: string;
  ctaText2?: string;
  ctaLink2?: string;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSFeaturedItem {
  id: string;
  itemType: 'product' | 'service' | 'vendor' | 'retailer' | 'manufacturer';
  itemId: string;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSFooterContent {
  id: string;
  sectionKey: string;
  title: string;
  content: any;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSPageBanner {
  id: string;
  pageRoute: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSPopup {
  id: string;
  title: string;
  content: string;
  popupType: 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement';
  targetPages: string[];
  startDate?: string;
  endDate?: string;
  maxDisplaysPerSession: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSThemeSetting {
  id: string;
  settingKey: string;
  settingValue: string;
  settingType: 'color' | 'font_size' | 'spacing' | 'radius' | 'shadow' | 'mode';
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSCategoryBanner {
  id: string;
  categorySlug: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSCategory {
  id: string;
  categoryType: 'service' | 'product';
  imageUrl: string;
  providerCount: number;
  position: number;
  isActive: boolean;
  categoryId?: string;
  subcategoryId?: string;
  productCategoryId?: string;
  productSubcategoryId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CMSPromotionalCard {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  ctaText?: string;
  ctaLink?: string;
  backgroundColor: string;
  textColor: string;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CMSPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Create/Update DTOs (camelCase)
export interface CreateCMSBannerData {
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  ctaText?: string;
  ctaLink?: string;
  ctaText2?: string;
  ctaLink2?: string;
  position: number;
  isActive: boolean;
}

export type UpdateCMSBannerData = Partial<CreateCMSBannerData>

export interface CreateCMSFeaturedItemData {
  itemType: 'product' | 'service' | 'vendor' | 'retailer' | 'manufacturer';
  itemId: string;
  position: number;
  isActive: boolean;
}

export type UpdateCMSFeaturedItemData = Partial<CreateCMSFeaturedItemData>

export interface CreateCMSFooterContentData {
  sectionKey: string;
  title: string;
  content: any;
  position: number;
  isActive: boolean;
}

export type UpdateCMSFooterContentData = Partial<CreateCMSFooterContentData>

export interface CreateCMSPageBannerData {
  pageRoute: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  isActive: boolean;
}

export type UpdateCMSPageBannerData = Partial<CreateCMSPageBannerData>

export interface CreateCMSPopupData {
  title: string;
  content: string;
  popupType: 'promotion' | 'alert' | 'discount' | 'maintenance' | 'announcement';
  targetPages: string[];
  startDate?: string;
  endDate?: string;
  maxDisplaysPerSession: number;
  isActive: boolean;
}

export type UpdateCMSPopupData = Partial<CreateCMSPopupData>

export interface CreateCMSThemeSettingData {
  settingKey: string;
  settingValue: string;
  settingType: 'color' | 'font_size' | 'spacing' | 'radius' | 'shadow' | 'mode';
  description?: string;
  isActive: boolean;
}

export type UpdateCMSThemeSettingData = Partial<CreateCMSThemeSettingData>

export interface CreateCMSCategoryBannerData {
  categorySlug: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  position: number;
  isActive: boolean;
}

export interface UpdateCMSCategoryBannerData extends Partial<CreateCMSCategoryBannerData> {}

export interface CreateCMSCategoryData {
  categoryType: 'service' | 'product';
  imageUrl: string;
  providerCount: number;
  position: number;
  isActive: boolean;
  categoryId?: string;
  subcategoryId?: string;
  productCategoryId?: string;
  productSubcategoryId?: string;
}

export interface UpdateCMSCategoryData extends Partial<CreateCMSCategoryData> {}

export interface CreateCMSPromotionalCardData {
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  ctaText?: string;
  ctaLink?: string;
  backgroundColor: string;
  textColor: string;
  position: number;
  isActive: boolean;
}

export interface UpdateCMSPromotionalCardData extends Partial<CreateCMSPromotionalCardData> {}

export interface CreateCMSPageData {
  slug: string;
  title: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  isActive: boolean;
}

export interface UpdateCMSPageData extends Partial<CreateCMSPageData> {}


class CMSService {
  // Banner Management
  async getAllBanners(isActive?: boolean): Promise<ApiResponse<CMSBanner[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/banners?${params.toString()}` : '/cms/banners';
    return apiClient.get<CMSBanner[]>(endpoint);
  }

  async getBannerById(id: string): Promise<ApiResponse<CMSBanner>> {
    return apiClient.get<CMSBanner>(`/cms/banners/${id}`);
  }

  async createBanner(bannerData: CreateCMSBannerData): Promise<ApiResponse<CMSBanner>> {
    return apiClient.post<CMSBanner>('/cms/banners', bannerData);
  }

  async updateBanner(id: string, bannerData: UpdateCMSBannerData): Promise<ApiResponse<CMSBanner>> {
    return apiClient.put<CMSBanner>(`/cms/banners/${id}`, bannerData);
  }

  async deleteBanner(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/banners/${id}`);
  }

  // Featured Items Management
  async getAllFeaturedItems(isActive?: boolean): Promise<ApiResponse<CMSFeaturedItem[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/featured-items?${params.toString()}` : '/cms/featured-items';
    return apiClient.get<CMSFeaturedItem[]>(endpoint);
  }

  async getFeaturedItemById(id: string): Promise<ApiResponse<CMSFeaturedItem>> {
    return apiClient.get<CMSFeaturedItem>(`/cms/featured-items/${id}`);
  }

  async createFeaturedItem(itemData: CreateCMSFeaturedItemData): Promise<ApiResponse<CMSFeaturedItem>> {
    return apiClient.post<CMSFeaturedItem>('/cms/featured-items', itemData);
  }

  async updateFeaturedItem(id: string, itemData: UpdateCMSFeaturedItemData): Promise<ApiResponse<CMSFeaturedItem>> {
    return apiClient.put<CMSFeaturedItem>(`/cms/featured-items/${id}`, itemData);
  }

  async deleteFeaturedItem(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/featured-items/${id}`);
  }

  // Footer Content Management
  async getAllFooterContent(isActive?: boolean): Promise<ApiResponse<CMSFooterContent[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/footer-content?${params.toString()}` : '/cms/footer-content';
    return apiClient.get<CMSFooterContent[]>(endpoint);
  }

  async getFooterContentBySectionKey(sectionKey: string): Promise<ApiResponse<CMSFooterContent>> {
    return apiClient.get<CMSFooterContent>(`/cms/footer-content/section/${sectionKey}`);
  }

  async createFooterContent(contentData: CreateCMSFooterContentData): Promise<ApiResponse<CMSFooterContent>> {
    return apiClient.post<CMSFooterContent>('/cms/footer-content', contentData);
  }

  async updateFooterContent(sectionKey: string, contentData: UpdateCMSFooterContentData): Promise<ApiResponse<CMSFooterContent>> {
    return apiClient.put<CMSFooterContent>(`/cms/footer-content/section/${sectionKey}`, contentData);
  }

  async deleteFooterContent(sectionKey: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/footer-content/section/${sectionKey}`);
  }

  // Page Banner Management
  async getAllPageBanners(isActive?: boolean): Promise<ApiResponse<CMSPageBanner[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/page-banners?${params.toString()}` : '/cms/page-banners';
    return apiClient.get<CMSPageBanner[]>(endpoint);
  }

  async getPageBannerByRoute(pageRoute: string): Promise<ApiResponse<CMSPageBanner>> {
    return apiClient.get<CMSPageBanner>(`/cms/page-banners/route/${pageRoute}`);
  }

  async createPageBanner(bannerData: CreateCMSPageBannerData): Promise<ApiResponse<CMSPageBanner>> {
    console.log('📤 Sending page banner data to backend:', bannerData);
    return apiClient.post<CMSPageBanner>('/cms/page-banners', bannerData);
  }

  async updatePageBanner(id: string, bannerData: UpdateCMSPageBannerData): Promise<ApiResponse<CMSPageBanner>> {
    return apiClient.put<CMSPageBanner>(`/cms/page-banners/${id}`, bannerData);
  }

  async deletePageBanner(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/page-banners/${id}`);
  }

  // Popup Management
  async getAllPopups(isActive?: boolean): Promise<ApiResponse<CMSPopup[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/popups?${params.toString()}` : '/cms/popups';
    return apiClient.get<CMSPopup[]>(endpoint);
  }

  async getPopupById(id: string): Promise<ApiResponse<CMSPopup>> {
    return apiClient.get<CMSPopup>(`/cms/popups/${id}`);
  }

  async createPopup(popupData: CreateCMSPopupData): Promise<ApiResponse<CMSPopup>> {
    return apiClient.post<CMSPopup>('/cms/popups', popupData);
  }

  async updatePopup(id: string, popupData: UpdateCMSPopupData): Promise<ApiResponse<CMSPopup>> {
    return apiClient.put<CMSPopup>(`/cms/popups/${id}`, popupData);
  }

  async deletePopup(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/popups/${id}`);
  }

  // Theme Settings Management
  async getAllThemeSettings(isActive?: boolean): Promise<ApiResponse<CMSThemeSetting[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/theme-settings?${params.toString()}` : '/cms/theme-settings';
    return apiClient.get<CMSThemeSetting[]>(endpoint);
  }

  async getThemeSettingByKey(settingKey: string): Promise<ApiResponse<CMSThemeSetting>> {
    return apiClient.get<CMSThemeSetting>(`/cms/theme-settings/${settingKey}`);
  }

  async createThemeSetting(settingData: CreateCMSThemeSettingData): Promise<ApiResponse<CMSThemeSetting>> {
    return apiClient.post<CMSThemeSetting>('/cms/theme-settings', settingData);
  }

  async updateThemeSetting(settingKey: string, settingValue: string): Promise<ApiResponse<CMSThemeSetting>> {
    return apiClient.put<CMSThemeSetting>(`/cms/theme-settings/${settingKey}`, { settingValue });
  }

  async deleteThemeSetting(settingKey: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/theme-settings/${settingKey}`);
  }

  // Category Banner Management
  async getAllCategoryBanners(isActive?: boolean): Promise<ApiResponse<CMSCategoryBanner[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/category-banners?${params.toString()}` : '/cms/category-banners';
    return apiClient.get<CMSCategoryBanner[]>(endpoint);
  }

  async getCategoryBannersBySlug(categorySlug: string, isActive?: boolean): Promise<ApiResponse<CMSCategoryBanner[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/category-banners/slug/${categorySlug}?${params.toString()}` : `/cms/category-banners/slug/${categorySlug}`;
    return apiClient.get<CMSCategoryBanner[]>(endpoint);
  }

  async getCategoryBannerById(id: string): Promise<ApiResponse<CMSCategoryBanner>> {
    return apiClient.get<CMSCategoryBanner>(`/cms/category-banners/${id}`);
  }

  async createCategoryBanner(bannerData: CreateCMSCategoryBannerData): Promise<ApiResponse<CMSCategoryBanner>> {
    return apiClient.post<CMSCategoryBanner>('/cms/category-banners', bannerData);
  }

  async updateCategoryBanner(id: string, bannerData: UpdateCMSCategoryBannerData): Promise<ApiResponse<CMSCategoryBanner>> {
    return apiClient.put<CMSCategoryBanner>(`/cms/category-banners/${id}`, bannerData);
  }

  async deleteCategoryBanner(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/category-banners/${id}`);
  }

  // Category Management
  async getAllCategories(isActive?: boolean): Promise<ApiResponse<CMSCategory[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/categories?${params.toString()}` : '/cms/categories';
    return apiClient.get<CMSCategory[]>(endpoint);
  }

  async getCategoryById(id: string): Promise<ApiResponse<CMSCategory>> {
    return apiClient.get<CMSCategory>(`/cms/categories/${id}`);
  }

  async createCategory(categoryData: CreateCMSCategoryData): Promise<ApiResponse<CMSCategory>> {
    return apiClient.post<CMSCategory>('/cms/categories', categoryData);
  }

  async updateCategory(id: string, categoryData: UpdateCMSCategoryData): Promise<ApiResponse<CMSCategory>> {
    return apiClient.put<CMSCategory>(`/cms/categories/${id}`, categoryData);
  }

  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/categories/${id}`);
  }

  // Promotional Card Management
  async getAllPromotionalCards(isActive?: boolean): Promise<ApiResponse<CMSPromotionalCard[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/promotional-cards?${params.toString()}` : '/cms/promotional-cards';
    return apiClient.get<CMSPromotionalCard[]>(endpoint);
  }

  async getPromotionalCardById(id: string): Promise<ApiResponse<CMSPromotionalCard>> {
    return apiClient.get<CMSPromotionalCard>(`/cms/promotional-cards/${id}`);
  }

  async createPromotionalCard(cardData: CreateCMSPromotionalCardData): Promise<ApiResponse<CMSPromotionalCard>> {
    return apiClient.post<CMSPromotionalCard>('/cms/promotional-cards', cardData);
  }

  async updatePromotionalCard(id: string, cardData: UpdateCMSPromotionalCardData): Promise<ApiResponse<CMSPromotionalCard>> {
    return apiClient.put<CMSPromotionalCard>(`/cms/promotional-cards/${id}`, cardData);
  }

  async deletePromotionalCard(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/promotional-cards/${id}`);
  }

  // CMS Pages Management
  async getAllCmsPages(isActive?: boolean): Promise<ApiResponse<CMSPage[]>> {
    const params = new URLSearchParams();
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    const endpoint = params.toString() ? `/cms/pages?${params.toString()}` : '/cms/pages';
    return apiClient.get<CMSPage[]>(endpoint);
  }

  async getCmsPageBySlug(slug: string): Promise<ApiResponse<CMSPage>> {
    return apiClient.get<CMSPage>(`/cms/pages/slug/${slug}`);
  }

  async getCmsPageById(id: string): Promise<ApiResponse<CMSPage>> {
    return apiClient.get<CMSPage>(`/cms/pages/${id}`);
  }

  async createCmsPage(pageData: CreateCMSPageData): Promise<ApiResponse<CMSPage>> {
    return apiClient.post<CMSPage>('/cms/pages', pageData);
  }

  async updateCmsPage(id: string, pageData: UpdateCMSPageData): Promise<ApiResponse<CMSPage>> {
    return apiClient.put<CMSPage>(`/cms/pages/${id}`, pageData);
  }

  async deleteCmsPage(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/cms/pages/${id}`);
  }

  // Utility method to get all CMS data
  async getAllCmsData(): Promise<ApiResponse<{
    banners: CMSBanner[];
    featuredItems: CMSFeaturedItem[];
    footerContent: CMSFooterContent[];
    pageBanners: CMSPageBanner[];
    popups: CMSPopup[];
    themeSettings: CMSThemeSetting[];
    categoryBanners: CMSCategoryBanner[];
    categories: CMSCategory[];
    promotionalCards: CMSPromotionalCard[];
    pages: CMSPage[];
  }>> {
    return apiClient.get('/cms/all');
  }

  // Image upload utility
  async uploadImage(file: File, folder: string = 'cms'): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await apiClient.post<{ url: string }>('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('🖼️ Upload response:', response);

    // Return the relative URL as-is since backend now accepts them
    const relativeUrl = response.data.url;
    
    console.log('🖼️ Upload URL (relative):', relativeUrl);
    
    return relativeUrl;
  }
}

export const cmsService = new CMSService();
