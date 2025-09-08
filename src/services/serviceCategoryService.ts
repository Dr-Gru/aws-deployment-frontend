import { apiClient, ApiResponse } from '@/lib/api';

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  level: 1 | 2 | 3; // 1=Category, 2=Subcategory, 3=Actual Service
  parentId?: string;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: string;
    name: string;
    slug: string;
    description?: string;
  };
  children?: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    level: number;
    position: number;
    imageUrl?: string;
  }[];
  services?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
    isActive: boolean;
  }[];
}

export interface ServiceCategoryFormData {
  name: string;
  description?: string;
  imageUrl?: string;
  level: 1 | 2 | 3;
  parentId?: string | null;
  position: number;
  isActive: boolean;
}

class ServiceCategoryService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all service categories
  async getAllCategories(): Promise<ApiResponse<ServiceCategory[]>> {
    return apiClient.get<ServiceCategory[]>('/service-categories');
  }

  // Get active service categories only
  async getActiveCategories(): Promise<ApiResponse<ServiceCategory[]>> {
    return apiClient.get<ServiceCategory[]>('/service-categories/active');
  }

  // Get category by ID
  async getCategoryById(id: string): Promise<ApiResponse<ServiceCategory>> {
    return apiClient.get<ServiceCategory>(`/service-categories/${id}`);
  }

  // Get categories by level (1, 2, or 3)
  async getCategoriesByLevel(level: 1 | 2 | 3): Promise<ApiResponse<ServiceCategory[]>> {
    return apiClient.get<ServiceCategory[]>(`/service-categories/level/${level}`);
  }

  // Get child categories of a parent
  async getChildCategories(parentId: string): Promise<ApiResponse<ServiceCategory[]>> {
    return apiClient.get<ServiceCategory[]>(`/service-categories/parent/${parentId}/children`);
  }

  // Get root categories (level 1)
  async getRootCategories(): Promise<ApiResponse<ServiceCategory[]>> {
    return apiClient.get<ServiceCategory[]>('/service-categories/root');
  }

  // Get category statistics
  async getCategoryStats(): Promise<ApiResponse<{
    total: number;
    active: number;
    inactive: number;
    level1: number;
    level2: number;
    level3: number;
  }>> {
    return apiClient.get('/service-categories/stats');
  }

  // Create new category
  async createCategory(categoryData: ServiceCategoryFormData): Promise<ApiResponse<ServiceCategory>> {
    this.ensureAuthenticated();
    return apiClient.post<ServiceCategory>('/service-categories', categoryData);
  }

  // Update category
  async updateCategory(id: string, updates: Partial<ServiceCategoryFormData>): Promise<ApiResponse<ServiceCategory>> {
    this.ensureAuthenticated();
    return apiClient.put<ServiceCategory>(`/service-categories/${id}`, updates);
  }

  // Delete category
  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/service-categories/${id}`);
  }

  // File upload helper (using existing API client upload method)
  async uploadImage(file: File, folder: string = 'service-categories'): Promise<string> {
    const response = await apiClient.uploadFile('/upload', file, { folder });
    
    if (!response.success || !response.data) {
      throw new Error(response.error || 'File upload failed');
    }

    return response.data.url;
  }
}

// Export a singleton instance
export const serviceCategoryService = new ServiceCategoryService();
export default serviceCategoryService;
