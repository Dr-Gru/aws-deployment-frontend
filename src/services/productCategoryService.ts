import { apiClient, ApiResponse } from '@/lib/api';

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  level: 1 | 2; // 1=Category, 2=Subcategory
  parentId?: string;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  parent?: {
    id: string;
    name: string;
    slug: string;
  };
  children?: {
    id: string;
    name: string;
    slug: string;
    level: number;
    position: number;
  }[];
  products?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
    isActive: boolean;
  }[];
}

export interface ProductCategoryFormData {
  name: string;
  description?: string;
  imageUrl?: string;
  level: 1 | 2;
  parentId?: string | null;
  position: number;
  isActive: boolean;
}

class ProductCategoryService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all product categories
  async getAllCategories(): Promise<ApiResponse<ProductCategory[]>> {
    return apiClient.get<ProductCategory[]>('/product-categories');
  }

  // Get active product categories only
  async getActiveCategories(): Promise<ApiResponse<ProductCategory[]>> {
    return apiClient.get<ProductCategory[]>('/product-categories/active');
  }

  // Get category by ID
  async getCategoryById(id: string): Promise<ApiResponse<ProductCategory>> {
    return apiClient.get<ProductCategory>(`/product-categories/${id}`);
  }

  // Get categories by level (1 or 2)
  async getCategoriesByLevel(level: 1 | 2): Promise<ApiResponse<ProductCategory[]>> {
    return apiClient.get<ProductCategory[]>(`/product-categories/level/${level}`);
  }

  // Get child categories of a parent
  async getChildCategories(parentId: string): Promise<ApiResponse<ProductCategory[]>> {
    return apiClient.get<ProductCategory[]>(`/product-categories/parent/${parentId}/children`);
  }

  // Get root categories (level 1)
  async getRootCategories(): Promise<ApiResponse<ProductCategory[]>> {
    return apiClient.get<ProductCategory[]>('/product-categories/root');
  }

  // Get category statistics
  async getCategoryStats(): Promise<ApiResponse<{
    total: number;
    active: number;
    inactive: number;
    level1: number;
    level2: number;
  }>> {
    return apiClient.get('/product-categories/stats');
  }

  // Create new category
  async createCategory(categoryData: ProductCategoryFormData): Promise<ApiResponse<ProductCategory>> {
    this.ensureAuthenticated();
    return apiClient.post<ProductCategory>('/product-categories', categoryData);
  }

  // Update category
  async updateCategory(id: string, updates: Partial<ProductCategoryFormData>): Promise<ApiResponse<ProductCategory>> {
    this.ensureAuthenticated();
    return apiClient.put<ProductCategory>(`/product-categories/${id}`, updates);
  }

  // Delete category
  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/product-categories/${id}`);
  }

  // File upload helper (using existing API client upload method)
  async uploadImage(file: File, folder: string = 'product-categories'): Promise<string> {
    const response = await apiClient.uploadFile('/upload', file, { folder });
    
    if (!response.success || !response.data) {
      throw new Error(response.error || 'File upload failed');
    }

    return response.data.url;
  }
}

// Export a singleton instance
export const productCategoryService = new ProductCategoryService();
export default productCategoryService;
