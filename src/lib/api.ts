import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// API Response types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string | null;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

// API Client class
class ApiClient {
  private axiosInstance: AxiosInstance;
  private baseUrl: string;

  constructor() {
<<<<<<< HEAD
    //this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://stg.urembohub.com/api';
    
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

=======
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://urembo.miniroot.co.ke/api';
>>>>>>> a264f935d74b761a7d4ebe9cb6da3e1c2fce0d08
    
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  // Get auth token from localStorage
  private getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // Set auth token in localStorage
  public setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  // Remove auth token from localStorage
  public removeAuthToken(): void {
    localStorage.removeItem('auth_token');
  }

  // Generic request method using axios
  private async request<T>(
    config: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response: AxiosResponse<T> = await this.axiosInstance.request(config);
      
      return {
        success: true,
        data: response.data,
        error: null,
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      let errorMessage = 'An unexpected error occurred';
      
      if (axiosError.response) {
        // Server responded with error status
        const responseData = axiosError.response.data as { message?: string };
        errorMessage = responseData?.message || `HTTP ${axiosError.response.status}: ${axiosError.response.statusText}`;
      } else if (axiosError.request) {
        // Request was made but no response received
        errorMessage = 'Network error - please check your connection';
      } else {
        // Something else happened
        errorMessage = axiosError.message || errorMessage;
      }

      return {
        success: false,
        error: errorMessage,
        data: null,
      };
    }
  }

  // HTTP Methods
  async get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'GET',
      url: endpoint,
      ...config,
    });
  }

  async post<T>(
    endpoint: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'POST',
      url: endpoint,
      data,
      ...config,
    });
  }

  async put<T>(
    endpoint: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'PUT',
      url: endpoint,
      data,
      ...config,
    });
  }

  async patch<T>(
    endpoint: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'PATCH',
      url: endpoint,
      data,
      ...config,
    });
  }

  async delete<T>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>({
      method: 'DELETE',
      url: endpoint,
      ...config,
    });
  }

  // File upload method
  async uploadFile<T>(
    endpoint: string,
    file: File,
    additionalData?: Record<string, unknown>
  ): Promise<ApiResponse<T>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      if (additionalData) {
        Object.entries(additionalData).forEach(([key, value]) => {
          formData.append(key, String(value));
        });
      }

      const response: AxiosResponse<T> = await this.axiosInstance.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        success: true,
        data: response.data,
        error: null,
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      let errorMessage = 'File upload failed';
      
      if (axiosError.response) {
        const responseData = axiosError.response.data as { message?: string };
        errorMessage = responseData?.message || `HTTP ${axiosError.response.status}: ${axiosError.response.statusText}`;
      } else if (axiosError.request) {
        errorMessage = 'Network error - please check your connection';
      } else {
        errorMessage = axiosError.message || errorMessage;
      }

      return {
        success: false,
        error: errorMessage,
        data: null,
      };
    }
  }
}

// Create and export a singleton instance
export const apiClient = new ApiClient();

// Export the class for testing or custom instances
export { ApiClient };
