import { apiClient, ApiResponse } from '@/lib/api';

export interface Service {
  id: string;
  vendorId: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  durationMinutes: number;
  imageUrl?: string;
  category?: string;
  categoryId?: string;
  subcategoryId?: string;
  actualServiceId?: string;
  deliveryMethod?: string;
  tags?: string[];
  metadata?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  vendor?: {
    id: string;
    email: string;
    fullName: string;
    businessName?: string;
  };
  serviceCategory?: {
    id: string;
    name: string;
    description?: string;
  };
  serviceSubcategory?: {
    id: string;
    name: string;
    description?: string;
  };
}

export interface CreateServiceData {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  durationMinutes: number;
  imageUrl?: string;
  category?: string;
  categoryId?: string;
  subcategoryId?: string;
  actualServiceId?: string;
  deliveryMethod?: string;
  tags?: string[];
  metadata?: any;
  isActive?: boolean;
}

export interface UpdateServiceData {
  name?: string;
  description?: string;
  price?: number;
  currency?: string;
  durationMinutes?: number;
  imageUrl?: string;
  category?: string;
  categoryId?: string;
  subcategoryId?: string;
  actualServiceId?: string;
  deliveryMethod?: string;
  tags?: string[];
  metadata?: any;
  isActive?: boolean;
}

// Staff interfaces
export interface Staff {
  id: string;
  vendorId: string;
  name: string;
  bio?: string;
  specialties?: string[];
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStaffData {
  name: string;
  bio?: string;
  specialties?: string[];
  imageUrl?: string;
  isActive?: boolean;
}

export interface UpdateStaffData {
  name?: string;
  bio?: string;
  specialties?: string[];
  imageUrl?: string;
  isActive?: boolean;
}

class ServicesService {
  // Check if user is authenticated before making requests
  private ensureAuthenticated(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('User must be authenticated to perform this action');
    }
  }

  // Get all services
  async getAllServices(category?: string, isActive?: boolean): Promise<ApiResponse<Service[]>> {
    let endpoint = '/services';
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
    
    return apiClient.get<Service[]>(endpoint);
  }

  // Get service by ID
  async getServiceById(id: string): Promise<ApiResponse<Service>> {
    return apiClient.get<Service>(`/services/${id}`);
  }

  // Create new service
  async createService(serviceData: CreateServiceData): Promise<ApiResponse<Service>> {
    this.ensureAuthenticated();
    return apiClient.post<Service>('/services', serviceData);
  }

  // Update service
  async updateService(id: string, updates: UpdateServiceData): Promise<ApiResponse<Service>> {
    this.ensureAuthenticated();
    return apiClient.put<Service>(`/services/${id}`, updates);
  }

  // Delete service
  async deleteService(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/services/${id}`);
  }

  // Get user's services
  async getUserServices(): Promise<ApiResponse<Service[]>> {
    this.ensureAuthenticated();
    return apiClient.get<Service[]>('/services/my/services');
  }

  // Get services by category
  async getServicesByCategory(category: string): Promise<ApiResponse<Service[]>> {
    return apiClient.get<Service[]>(`/services/category/${category}`);
  }

  // Get services by category ID
  async getServicesByCategoryId(categoryId: string): Promise<ApiResponse<Service[]>> {
    return apiClient.get<Service[]>(`/services/category-id/${categoryId}`);
  }

  // Search services
  async searchServices(query: string): Promise<ApiResponse<Service[]>> {
    return apiClient.get<Service[]>(`/services/search?q=${encodeURIComponent(query)}`);
  }

  // Get services by delivery method
  async getServicesByDeliveryMethod(deliveryMethod: string): Promise<ApiResponse<Service[]>> {
    return apiClient.get<Service[]>(`/services/delivery/${deliveryMethod}`);
  }

  // Get services by price range
  async getServicesByPriceRange(minPrice?: number, maxPrice?: number): Promise<ApiResponse<Service[]>> {
    const params = new URLSearchParams();
    if (minPrice !== undefined) {
      params.append('minPrice', minPrice.toString());
    }
    if (maxPrice !== undefined) {
      params.append('maxPrice', maxPrice.toString());
    }
    
    return apiClient.get<Service[]>(`/services/price-range?${params.toString()}`);
  }

  // Get services by duration
  async getServicesByDuration(maxDuration: number): Promise<ApiResponse<Service[]>> {
    return apiClient.get<Service[]>(`/services/duration/${maxDuration}`);
  }

  // Get services by tags
  async getServicesByTags(tags: string[]): Promise<ApiResponse<Service[]>> {
    const tagsParam = tags.join(',');
    return apiClient.get<Service[]>(`/services/tags?tags=${encodeURIComponent(tagsParam)}`);
  }

  // File upload helper (using existing API client upload method)
  async uploadImage(file: File, folder: string = 'services'): Promise<string> {
    const response = await apiClient.uploadFile('/upload', file, { folder });
    
    if (!response.success || !response.data) {
      throw new Error(response.error || 'File upload failed');
    }

    return (response.data as { url: string }).url;
  }

  // Staff Management Methods
  // Get all staff
  async getAllStaff(vendorId?: string, isActive?: boolean): Promise<ApiResponse<Staff[]>> {
    const params = new URLSearchParams();
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    
    const endpoint = params.toString() ? `/services/staff?${params.toString()}` : '/services/staff';
    return apiClient.get<Staff[]>(endpoint);
  }

  // Get staff by ID
  async getStaffById(id: string): Promise<ApiResponse<Staff>> {
    return apiClient.get<Staff>(`/services/staff/${id}`);
  }

  // Create new staff member
  async createStaff(staffData: CreateStaffData): Promise<ApiResponse<Staff>> {
    this.ensureAuthenticated();
    return apiClient.post<Staff>('/services/staff', staffData);
  }

  // Update staff member
  async updateStaff(id: string, updates: UpdateStaffData): Promise<ApiResponse<Staff>> {
    this.ensureAuthenticated();
    return apiClient.put<Staff>(`/services/staff/${id}`, updates);
  }

  // Delete staff member
  async deleteStaff(id: string): Promise<ApiResponse<void>> {
    this.ensureAuthenticated();
    return apiClient.delete<void>(`/services/staff/${id}`);
  }

  // Get staff by vendor ID
  async getStaffByVendorId(vendorId: string, isActive?: boolean): Promise<ApiResponse<Staff[]>> {
    const params = new URLSearchParams();
    
    if (isActive !== undefined) {
      params.append('isActive', isActive.toString());
    }
    
    const endpoint = params.toString() ? `/services/staff/vendor/${vendorId}?${params.toString()}` : `/services/staff/vendor/${vendorId}`;
    return apiClient.get<Staff[]>(endpoint);
  }

  // Search staff
  async searchStaff(query: string, vendorId?: string): Promise<ApiResponse<Staff[]>> {
    const params = new URLSearchParams();
    params.append('query', query);
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    
    return apiClient.get<Staff[]>(`/services/staff/search?${params.toString()}`);
  }

  // Get staff by specialties
  async getStaffBySpecialties(specialties: string[], vendorId?: string): Promise<ApiResponse<Staff[]>> {
    const params = new URLSearchParams();
    params.append('specialties', specialties.join(','));
    
    if (vendorId) {
      params.append('vendorId', vendorId);
    }
    
    return apiClient.get<Staff[]>(`/services/staff/specialties?${params.toString()}`);
  }
}

// Export a singleton instance
export const servicesService = new ServicesService();
export default servicesService;
