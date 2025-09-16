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
  categoryId?: string;
  subcategoryId?: string;
  sku?: string;
  tags?: string[];
  qcStatus?: string;
  imageUrl?: string;
  stockQuantity: number;
  isActive: boolean;
  createdByRole: 'manufacturer' | 'retailer' | 'vendor' | 'client' | 'admin';
  createdAt: string;
  updatedAt: string;
  category?: ProductCategory;
  subcategory?: ProductCategory;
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
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://stg.urembohub.com/api';
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://urembo.miniroot.co.ke/api';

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

      const response = await apiClient.get<ApiResponse<Product[]>>(endpoint);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch products');
      }

      // Convert snake_case to camelCase for frontend
      // const products: Product[] = (response.data as unknown as Product[]).map((product: Product) => ({
      //   id: product.id,
      //   retailerId: product.retailerId || product.retailerId,
      //   manufacturerId: product.manufacturerId || product.manufacturerId,
      //   name: product.name,
      //   description: product.description,
      //   price: product.price,
      //   currency: product.currency,
      //   category: product.category,
      //   imageUrl: product.imageUrl || product.imageUrl,
      //   stockQuantity: product.stockQuantity || product.stockQuantity,
      //   isActive: product.isActive || product.isActive,
      //   createdByRole: product.createdByRole || product.createdByRole,
      //   createdAt: product.createdAt || product.createdAt,
      //   updatedAt: product.updatedAt || product.updatedAt,
      // }));

      return {
        success: true,
        data: response.data as unknown as Product[],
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
      const response = await apiClient.get<Product>(`/products/${productId}`);
      
      if (!response.success || !response.data) {
        return {
          success: response.success,
          data: null,
          error: response.error,
        };
      }

      // Convert snake_case to camelCase for frontend
      // const product: Product = {
      //   id: response.data.id,
      //   retailerId: response.data.retailerId || response.data.retailerId,
      //   manufacturerId: response.data.manufacturerId || response.data.manufacturerId,
      //   name: response.data.name,
      //   description: response.data.description,
      //   price: response.data.price,
      //   currency: response.data.currency,
      //   category: response.data.category,
      //   imageUrl: response.data.imageUrl || response.data.imageUrl,
      //   stockQuantity: response.data.stockQuantity || response.data.stockQuantity,
      //   isActive: response.data.isActive || response.data.isActive,
      //   createdByRole: response.data.createdByRole || response.data.createdByRole,
      //   createdAt: response.data.createdAt || response.data.createdAt,
      //   updatedAt: response.data.updatedAt || response.data.updatedAt,
      // };
      
      return {
        success: response.success,
        data: response.data as unknown as Product,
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
      // const apiPayload = {
      //   name: productData.name,
      //   description: productData.description,
      //   price: productData.price,
      //   currency: productData.currency,
      //   stockQuantity: productData.stockQuantity,
      //   imageUrl: productData.imageUrl,
      //   categoryId: productData.categoryId,
      //   subcategoryId: productData.subcategoryId,
      //   sku: productData.sku,
      //   tags: productData.tags,
      //   qcStatus: productData.qcStatus,
      //   manufacturerId: productData.manufacturerId,
      //   retailerId: productData.retailerId,
      // };

      const response = await apiClient.post<Product>('/products', productData);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to create product');
      }

      // Convert snake_case to camelCase for frontend
      // const product: Product = {
      //   id: response.data.id,
      //   retailerId: response.data.retailerId || response.data.retailerId,
      //   manufacturerId: response.data.manufacturerId || response.data.manufacturerId,
      //   name: response.data.name,
      //   description: response.data.description,
      //   price: response.data.price,
      //   currency: response.data.currency,
      //   category: response.data.category,
      //   imageUrl: response.data.imageUrl || response.data.imageUrl,
      //   stockQuantity: response.data.stockQuantity || response.data.stockQuantity,
      //   isActive: response.data.isActive || response.data.isActive,
      //   createdByRole: response.data.createdByRole || response.data.createdByRole,
      //   createdAt: response.data.createdAt || response.data.createdAt,
      //   updatedAt: response.data.updatedAt || response.data.updatedAt,
      // };

      return {
        success: true,
        data: response.data as unknown as Product,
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
      // const apiPayload: UpdateProductData = {};
      // if (updates.name !== undefined) apiPayload.name = updates.name;
      // if (updates.description !== undefined) apiPayload.description = updates.description;
      // if (updates.price !== undefined) apiPayload.price = updates.price;
      // if (updates.currency !== undefined) apiPayload.currency = updates.currency;
      // if (updates.stockQuantity !== undefined) apiPayload.stockQuantity = updates.stockQuantity;
      // if (updates.imageUrl !== undefined) apiPayload.imageUrl = updates.imageUrl;
      // if (updates.categoryId !== undefined) apiPayload.categoryId = updates.categoryId;
      // if (updates.subcategoryId !== undefined) apiPayload.subcategoryId = updates.subcategoryId;
      // if (updates.sku !== undefined) apiPayload.sku = updates.sku;
      // if (updates.tags !== undefined) apiPayload.tags = updates.tags;
      // if (updates.qcStatus !== undefined) apiPayload.qcStatus = updates.qcStatus;
      // if (updates.isActive !== undefined) apiPayload.isActive = updates.isActive;

      const response = await apiClient.put<Product>(`/products/${productId}`, updates);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to update product');
      }

      // Convert snake_case to camelCase for frontend
      // const product: Product = {
      //   id: response.data.id,
      //   retailerId: response.data.retailerId || response.data.retailerId,
      //   manufacturerId: response.data.manufacturerId || response.data.manufacturerId,
      //   name: response.data.name,
      //   description: response.data.description,
      //   price: response.data.price,
      //   currency: response.data.currency,
      //   category: response.data.category,
      //   imageUrl: response.data.imageUrl || response.data.imageUrl,
      //   stockQuantity: response.data.stockQuantity || response.data.stockQuantity,
      //   isActive: response.data.isActive || response.data.isActive,
      //   createdByRole: response.data.createdByRole || response.data.createdByRole,
      //   createdAt: response.data.createdAt || response.data.createdAt,
      //   updatedAt: response.data.updatedAt || response.data.updatedAt,
      // };

      return {
        success: true,
        data: response.data as unknown as Product,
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
      const response = await apiClient.get<ApiResponse<Product[]>>('/products/my/products');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch user products');
      }

      // Convert snake_case to camelCase for frontend
      // const products: Product[] = (response.data as unknown as Product[]).map((product: Product) => ({
      //   id: product.id,
      //   retailerId: product.retailerId || product.retailerId,
      //   manufacturerId: product.manufacturerId || product.manufacturerId,
      //   name: product.name,
      //   description: product.description,
      //   price: product.price,
      //   currency: product.currency,
      //   category: product.category,
      //   imageUrl: product.imageUrl || product.imageUrl,
      //   stockQuantity: product.stockQuantity || product.stockQuantity,
      //   isActive: product.isActive || product.isActive,
      //   createdByRole: product.createdByRole || product.createdByRole,
      //   createdAt: product.createdAt || product.createdAt,
      //   updatedAt: product.updatedAt || product.updatedAt,
      // }));

      return {
        success: true,
        data: response.data as unknown as Product[],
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

  async getProductsByCategoryId(categoryId: string): Promise<ApiResponse<Product[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Product[]>>(`/products/category/${categoryId}`);
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch products by category ID');
      }

      return {
        success: true,
        data: response.data as unknown as Product[],
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products by category ID',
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
        product.createdByRole === 'manufacturer'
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
      const response = await apiClient.get<ApiResponse<ManufacturerProduct[]>>('/products/my/products');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch manufacturer products');
      }

      // Convert snake_case to camelCase for frontend
      const products: ManufacturerProduct[] = (response.data as unknown as ManufacturerProduct[]).map((product: ManufacturerProduct) => ({
        id: product.id,
        retailerId: product.retailerId || product.retailerId,
        manufacturerId: product.manufacturerId || product.manufacturerId,
        name: product.name,
        description: product.description,
        price: product.price,
        currency: product.currency,
        category: product.category,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl || product.imageUrl,
        stockQuantity: product.stockQuantity || product.stockQuantity,
        isActive: product.isActive || product.isActive,
        createdByRole: product.createdByRole || product.createdByRole,
        createdAt: product.createdAt || product.createdAt,
        updatedAt: product.updatedAt || product.updatedAt,
        subcategory: product.subcategory,
        subcategoryId: product.subcategoryId,
        qcStatus: product.qcStatus || product.qcStatus,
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

  // Bulk update individual prices
  async bulkUpdateIndividualPrices(updates: { productId: string; newPrice: number }[]): Promise<ApiResponse<boolean>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        updates: updates.map(update => ({
          productId: update.productId,
          newPrice: update.newPrice,
        }))
      };
      
      const response = await apiClient.patch('/products/bulk/individual-prices', apiPayload);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to bulk update individual prices',
        data: null,
      };
    }
  }

  // Bulk update individual stock
  async bulkUpdateIndividualStock(updates: { productId: string; newStock: number }[]): Promise<ApiResponse<boolean>> {
    try {
      // Convert camelCase to snake_case for API
      const apiPayload = {
        updates: updates.map(update => ({
          productId: update.productId,
          newStock: update.newStock,
        }))
      };
      
      const response = await apiClient.patch('/products/bulk/individual-stock', apiPayload);
      
      return {
        success: response.success,
        data: response.success,
        error: response.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to bulk update individual stock',
        data: null,
      };
    }
  }

  // Get product categories (manufacturer-specific)
  async getProductCategories(): Promise<ApiResponse<ProductCategory[]>> {
    try {
      const response = await apiClient.get<ApiResponse<ProductCategory[]>>('/products/categories');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch product categories');
      }

      // Convert snake_case to camelCase for frontend
        const categories: ProductCategory[] = (response.data as unknown as ProductCategory[]).map((category: ProductCategory) => ({
        id: category.id,
        manufacturerId: category.manufacturerId || category.manufacturerId,
        name: category.name,
        description: category.description,
        isActive: category.isActive || category.isActive,
        createdAt: category.createdAt || category.createdAt,
        updatedAt: category.updatedAt || category.updatedAt,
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
