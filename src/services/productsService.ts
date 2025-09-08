import { apiClient } from '@/lib/api';

// Product interfaces
export interface Product {
  id: string;
  retailerId: string;
  manufacturerId?: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  category?: string;
  imageUrl?: string;
  stockQuantity: number;
  isActive: boolean;
  createdByRole: 'manufacturer' | 'retailer' | 'vendor' | 'client' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  stockQuantity?: number;
  imageUrl?: string;
  categoryId?: string;
  subcategoryId?: string;
  sku?: string;
  tags?: string[];
  qcStatus?: string;
  manufacturerId?: string;
  retailerId?: string;
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  price?: number;
  currency?: string;
  stockQuantity?: number;
  imageUrl?: string;
  categoryId?: string;
  subcategoryId?: string;
  sku?: string;
  tags?: string[];
  qcStatus?: string;
  isActive?: boolean;
}

export interface UpdateStockDto {
  quantity: number;
}

export interface UpdateQcStatusDto {
  qcStatus: string;
}

export interface ManufacturerProduct extends Product {
  subcategory?: string;
  qcStatus: 'pending' | 'passed' | 'rejected';
  sku?: string;
  tags?: string[];
}

export interface ProductCategory {
  id: string;
  manufacturerId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BulkPriceUpdate {
  productIds: string[];
  updateType: 'percentage' | 'fixed';
  value: number;
}

// API Response types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string | null;
  success: boolean;
}

// Products Service Class
export class ProductsService {
  private baseUrl = '';

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  }

  // Get all products with optional filtering
  async getAllProducts(category?: string, isActive?: boolean): Promise<ApiResponse<Product[]>> {
    try {
      let endpoint = '/products';
      const params = new URLSearchParams();
      
      if (category) {
        params.append('category', category);
      }
      if (isActive !== undefined) {
        params.append('isActive', isActive.toString());
      }
      
      if (params.toString()) {
        endpoint += `?${params.toString()}`;
      }

      const response = await apiClient.get<ApiResponse<any[]>>(endpoint);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch products');
      }

      // Convert snake_case to camelCase for frontend
      const products: Product[] = (response.data as any[]).map((product: any) => ({
        id: product.id,
        retailerId: product.retailerId || product.retailer_id,
        manufacturerId: product.manufacturerId || product.manufacturer_id,
        name: product.name,
        description: product.description,
        price: product.price,
        currency: product.currency,
        category: product.category,
        imageUrl: product.imageUrl || product.image_url,
        stockQuantity: product.stockQuantity || product.stock_quantity,
        isActive: product.isActive || product.is_active,
        createdByRole: product.createdByRole || product.created_by_role,
        createdAt: product.createdAt || product.created_at,
        updatedAt: product.updatedAt || product.updated_at,
      }));

      return {
        success: true,
        data: products,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products',
        data: null,
      };
    }
  }

  // Get product by ID
  async getProductById(productId: string): Promise<ApiResponse<Product | null>> {
    try {
      const response = await apiClient.get<any>(`/products/${productId}`);
      
      if (!response.success || !response.data) {
        return {
          success: response.success,
          data: null,
          error: response.error,
        };
      }

      // Convert snake_case to camelCase for frontend
      const product: Product = {
        id: response.data.id,
        retailerId: response.data.retailerId || response.data.retailer_id,
        manufacturerId: response.data.manufacturerId || response.data.manufacturer_id,
        name: response.data.name,
        description: response.data.description,
        price: response.data.price,
        currency: response.data.currency,
        category: response.data.category,
        imageUrl: response.data.imageUrl || response.data.image_url,
        stockQuantity: response.data.stockQuantity || response.data.stock_quantity,
        isActive: response.data.isActive || response.data.is_active,
        createdByRole: response.data.createdByRole || response.data.created_by_role,
        createdAt: response.data.createdAt || response.data.created_at,
        updatedAt: response.data.updatedAt || response.data.updated_at,
      };
      
      return {
        success: response.success,
        data: product,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch product',
        data: null,
      };
    }
  }

  // Create new product
  async createProduct(productData: CreateProductData): Promise<ApiResponse<Product | null>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        currency: productData.currency,
        stock_quantity: productData.stockQuantity,
        image_url: productData.imageUrl,
        category_id: productData.categoryId,
        subcategory_id: productData.subcategoryId,
        sku: productData.sku,
        tags: productData.tags,
        qc_status: productData.qcStatus,
        manufacturer_id: productData.manufacturerId,
        retailer_id: productData.retailerId,
      };

      const response = await apiClient.post<any>('/products', apiPayload);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to create product');
      }

      // Convert snake_case to camelCase for frontend
      const product: Product = {
        id: response.data.id,
        retailerId: response.data.retailerId || response.data.retailer_id,
        manufacturerId: response.data.manufacturerId || response.data.manufacturer_id,
        name: response.data.name,
        description: response.data.description,
        price: response.data.price,
        currency: response.data.currency,
        category: response.data.category,
        imageUrl: response.data.imageUrl || response.data.image_url,
        stockQuantity: response.data.stockQuantity || response.data.stock_quantity,
        isActive: response.data.isActive || response.data.is_active,
        createdByRole: response.data.createdByRole || response.data.created_by_role,
        createdAt: response.data.createdAt || response.data.created_at,
        updatedAt: response.data.updatedAt || response.data.updated_at,
      };

      return {
        success: true,
        data: product,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create product',
        data: null,
      };
    }
  }

  // Update product
  async updateProduct(productId: string, updates: UpdateProductData): Promise<ApiResponse<Product | null>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload: any = {};
      if (updates.name !== undefined) apiPayload.name = updates.name;
      if (updates.description !== undefined) apiPayload.description = updates.description;
      if (updates.price !== undefined) apiPayload.price = updates.price;
      if (updates.currency !== undefined) apiPayload.currency = updates.currency;
      if (updates.stockQuantity !== undefined) apiPayload.stock_quantity = updates.stockQuantity;
      if (updates.imageUrl !== undefined) apiPayload.image_url = updates.imageUrl;
      if (updates.categoryId !== undefined) apiPayload.category_id = updates.categoryId;
      if (updates.subcategoryId !== undefined) apiPayload.subcategory_id = updates.subcategoryId;
      if (updates.sku !== undefined) apiPayload.sku = updates.sku;
      if (updates.tags !== undefined) apiPayload.tags = updates.tags;
      if (updates.qcStatus !== undefined) apiPayload.qc_status = updates.qcStatus;
      if (updates.isActive !== undefined) apiPayload.is_active = updates.isActive;

      const response = await apiClient.put<any>(`/products/${productId}`, apiPayload);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to update product');
      }

      // Convert snake_case to camelCase for frontend
      const product: Product = {
        id: response.data.id,
        retailerId: response.data.retailerId || response.data.retailer_id,
        manufacturerId: response.data.manufacturerId || response.data.manufacturer_id,
        name: response.data.name,
        description: response.data.description,
        price: response.data.price,
        currency: response.data.currency,
        category: response.data.category,
        imageUrl: response.data.imageUrl || response.data.image_url,
        stockQuantity: response.data.stockQuantity || response.data.stock_quantity,
        isActive: response.data.isActive || response.data.is_active,
        createdByRole: response.data.createdByRole || response.data.created_by_role,
        createdAt: response.data.createdAt || response.data.created_at,
        updatedAt: response.data.updatedAt || response.data.updated_at,
      };

      return {
        success: true,
        data: product,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update product',
        data: null,
      };
    }
  }

  // Delete product
  async deleteProduct(productId: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.delete(`/products/${productId}`);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete product',
        data: null,
      };
    }
  }

  // Get user's products (my products)
  async getUserProducts(): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<any[]>>('/products/my/products');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch user products');
      }

      // Convert snake_case to camelCase for frontend
      const products: Product[] = (response.data as any[]).map((product: any) => ({
        id: product.id,
        retailerId: product.retailerId || product.retailer_id,
        manufacturerId: product.manufacturerId || product.manufacturer_id,
        name: product.name,
        description: product.description,
        price: product.price,
        currency: product.currency,
        category: product.category,
        imageUrl: product.imageUrl || product.image_url,
        stockQuantity: product.stockQuantity || product.stock_quantity,
        isActive: product.isActive || product.is_active,
        createdByRole: product.createdByRole || product.created_by_role,
        createdAt: product.createdAt || product.created_at,
        updatedAt: product.updatedAt || product.updated_at,
      }));

      return {
        success: true,
        data: products,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user products',
        data: null,
      };
    }
  }

  // Get products by category
  async getProductsByCategory(category: string): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Product[]>>(`/products/category/${category}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch products by category');
      }

      return {
        success: true,
        data: response.data as unknown as Product[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products by category',
        data: null,
      };
    }
  }

  // Get products by manufacturer
  async getProductsByManufacturer(manufacturerId: string): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Product[]>>(`/products/manufacturer/${manufacturerId}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch manufacturer products');
      }

      return {
        success: true,
        data: response.data as unknown as Product[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch manufacturer products',
        data: null,
      };
    }
  }

  // Search products
  async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Product[]>>(`/products/search?q=${encodeURIComponent(query)}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to search products');
      }

      return {
        success: true,
        data: response.data as unknown as Product[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search products',
        data: null,
      };
    }
  }

  // Update stock quantity
  async updateStockQuantity(productId: string, quantity: number): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/products/${productId}/stock`, { quantity });
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update stock quantity',
        data: null,
      };
    }
  }

  // Update QC status
  async updateQcStatus(productId: string, qcStatus: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.patch(`/products/${productId}/qc-status`, { qcStatus });
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update QC status',
        data: null,
      };
    }
  }

  // Get low stock products
  async getLowStockProducts(threshold: number = 10): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Product[]>>(`/products/low-stock?threshold=${threshold}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch low stock products');
      }

      return {
        success: true,
        data: response.data as unknown as Product[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch low stock products',
        data: null,
      };
    }
  }

  // Get manufacturer products for restock (specific to retailer use case)
  async getManufacturerProducts(): Promise<ApiResponse<Product[]>> {
    try {
      // This would typically filter by manufacturer role
      const response = await this.getAllProducts(undefined, true);
      
      if (!response.success || !response.data) {
        return response;
      }

      // Filter for manufacturer products
      const manufacturerProducts = response.data.filter(product => 
        product.created_by_role === 'manufacturer'
      );

      return {
        success: true,
        data: manufacturerProducts,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch manufacturer products',
        data: null,
      };
    }
  }

  // Get manufacturer's own products (for manufacturer dashboard)
  async getManufacturerOwnProducts(): Promise<ApiResponse<ManufacturerProduct[]>> {
    try {
      const response = await apiClient.get<ApiResponse<any[]>>('/products/my/products');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch manufacturer products');
      }

      // Convert snake_case to camelCase for frontend
      const products: ManufacturerProduct[] = (response.data as any[]).map((product: any) => ({
        id: product.id,
        retailerId: product.retailerId || product.retailer_id,
        manufacturerId: product.manufacturerId || product.manufacturer_id,
        name: product.name,
        description: product.description,
        price: product.price,
        currency: product.currency,
        category: product.category,
        imageUrl: product.imageUrl || product.image_url,
        stockQuantity: product.stockQuantity || product.stock_quantity,
        isActive: product.isActive || product.is_active,
        createdByRole: product.createdByRole || product.created_by_role,
        createdAt: product.createdAt || product.created_at,
        updatedAt: product.updatedAt || product.updated_at,
        subcategory: product.subcategory,
        qcStatus: product.qcStatus || product.qc_status,
        sku: product.sku,
        tags: product.tags,
      }));

      return {
        success: true,
        data: products,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch manufacturer products',
        data: null,
      };
    }
  }

  // Bulk update prices
  async bulkUpdatePrices(updates: BulkPriceUpdate): Promise<ApiResponse<boolean>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        product_ids: updates.productIds,
        update_type: updates.updateType,
        value: updates.value,
      };
      
      const response = await apiClient.patch('/products/bulk/prices', apiPayload);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to bulk update prices',
        data: null,
      };
    }
  }

  // Bulk update stock
  async bulkUpdateStock(updates: { productId: string; stockQuantity: number }[]): Promise<ApiResponse<boolean>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        updates: updates.map(update => ({
          product_id: update.productId,
          stock_quantity: update.stockQuantity,
        }))
      };
      
      const response = await apiClient.patch('/products/bulk/stock', apiPayload);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to bulk update stock',
        data: null,
      };
    }
  }

  // Get product categories (manufacturer-specific)
  async getProductCategories(): Promise<ApiResponse<ProductCategory[]>> {
    try {
      const response = await apiClient.get<ApiResponse<any[]>>('/products/categories');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch product categories');
      }

      // Convert snake_case to camelCase for frontend
      const categories: ProductCategory[] = (response.data as any[]).map((category: any) => ({
        id: category.id,
        manufacturerId: category.manufacturerId || category.manufacturer_id,
        name: category.name,
        description: category.description,
        isActive: category.isActive || category.is_active,
        createdAt: category.createdAt || category.created_at,
        updatedAt: category.updatedAt || category.updated_at,
      }));

      return {
        success: true,
        data: categories,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch product categories',
        data: null,
      };
    }
  }

  // Create product category
  async createProductCategory(name: string, description?: string): Promise<ApiResponse<ProductCategory | null>> {
    try {
      const response = await apiClient.post<ProductCategory>('/products/categories', { name, description });
      
      if (!response.success || !response.data) {
        throw new Error('Failed to create product category');
      }

      // Convert snake_case to camelCase for frontend
      const categoryData: ProductCategory = {
        id: response.data.id,
        manufacturerId: (response.data as any).manufacturerId || (response.data as any).manufacturer_id,
        name: response.data.name,
        description: response.data.description,
        isActive: (response.data as any).isActive || (response.data as any).is_active,
        createdAt: (response.data as any).createdAt || (response.data as any).created_at,
        updatedAt: (response.data as any).updatedAt || (response.data as any).updated_at,
      };

      return {
        success: true,
        data: categoryData,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create product category',
        data: null,
      };
    }
  }

  // Update product category
  async updateProductCategory(categoryId: string, name: string, description?: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.put(`/products/categories/${categoryId}`, { name, description });
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update product category',
        data: null,
      };
    }
  }

  // Delete product category
  async deleteProductCategory(categoryId: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await apiClient.delete(`/products/categories/${categoryId}`);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete product category',
        data: null,
      };
    }
  }
}

// Export singleton instance
export const productsService = new ProductsService();
