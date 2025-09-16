import { apiClient, ApiResponse } from '@/lib/api';
import { 
  UserProfile, 
  SignUpData, 
  SignInData, 
  AuthResponse, 
  ProfileUpdateData 
} from '@/types';

class AuthService {
  // Sign up a new user
  async signUp(userData: SignUpData): Promise<ApiResponse<AuthResponse>> {
    try {
      console.log('userData',userData);
      const response = await apiClient.post<AuthResponse>('/auth/register', userData);
      console.log('response',response);

      if (response.success && response.data) {
        // Store the token in localStorage
        apiClient.setAuthToken(response.data.access_token);
        
        return {
          success: true,
          data: response.data,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Sign up failed',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unexpected error occurred during sign up',
        data: null,
      };
    }
  }

  // Sign in an existing user
  async signIn(credentials: SignInData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
        console.log('response&&&&&&&&&&&&&&&',response);
      if (response.success && response.data) {
        // Store the token in localStorage
        apiClient.setAuthToken(response.data.access_token);
        
        return {
          success: true,
          data: response.data,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Sign in failed',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred during sign in',
        data: null,
      };
    }
  }

  // Sign out the current user
  async signOut(): Promise<ApiResponse<void>> {
    try {
      // Call the API to invalidate the token on the server
      await apiClient.post('/auth/signout');
      
      // Remove the token from localStorage
      apiClient.removeAuthToken();

      return {
        success: true,
        data: undefined,
        error: null,
      };
    } catch (error) {
      // Even if the API call fails, we should still clear the local token
      apiClient.removeAuthToken();
      
      return {
        success: true, // Consider it successful since we cleared the local token
        data: undefined,
        error: null,
      };
    }
  }

  // Get current user profile
  async getCurrentUserProfile(): Promise<ApiResponse<UserProfile>> {
    try {
      const response = await apiClient.get<UserProfile>('/auth/profile');

      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Failed to fetch user profile',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error fetching user profile',
        data: null,
      };
    }
  }

  // Update user profile
  async updateProfile(profileData: ProfileUpdateData): Promise<ApiResponse<UserProfile>> {
    try {
      const response = await apiClient.put<UserProfile>('/auth/profile', profileData);

      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Failed to update profile',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error updating profile',
        data: null,
      };
    }
  }

  // Get user session (check if token is valid)
  async getSession(): Promise<ApiResponse<UserProfile>> {
    try {
      const token = localStorage.getItem('auth_token');
      
      if (!token) {
        return {
          success: false,
          error: 'No authentication token found',
          data: null,
        };
      }

      // Verify token by getting user profile
      const response = await this.getCurrentUserProfile();
      return response;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error getting session',
        data: null,
      };
    }
  }

  // Reset password
  async resetPassword(email: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>('/auth/reset-password', { email });

      if (response.success) {
        return {
          success: true,
          data: undefined,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Failed to send reset email',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error sending reset email',
        data: null,
      };
    }
  }

  // Update password
  async updatePassword(newPassword: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.put<void>('/auth/update-password', { 
        password: newPassword 
      });

      if (response.success) {
        return {
          success: true,
          data: undefined,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Failed to update password',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error updating password',
        data: null,
      };
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return false;

      // Verify token is still valid by making a request
      const response = await this.getCurrentUserProfile();
      return response.success;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }

  // Format authentication errors for user-friendly messages
  private formatAuthError(errorMessage: string): string {
    if (errorMessage.includes('duplicate key') || errorMessage.includes('already exists')) {
      return 'An account with this email address already exists. Please try signing in instead.';
    } else if (errorMessage.includes('database error saving new user')) {
      return 'There was an issue creating your account. Please try again or contact support.';
    } else if (errorMessage.includes('Invalid email')) {
      return 'Please enter a valid email address.';
    } else if (errorMessage.includes('Password should be at least')) {
      return 'Password must be at least 6 characters long.';
    }
    return errorMessage;
  }

  // Refresh token (if using refresh tokens)
  async refreshToken(): Promise<ApiResponse<{ token: string; refreshToken?: string }>> {
    try {
      const response = await apiClient.post<{ token: string; refreshToken?: string }>('/auth/refresh');

      if (response.success && response.data) {
        // Update the stored token
        apiClient.setAuthToken(response.data.token);
        
        return {
          success: true,
          data: response.data,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Failed to refresh token',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error refreshing token',
        data: null,
      };
    }
  }

  // Verify email
  async verifyEmail(token: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>('/auth/verify-email', { token });

      if (response.success) {
        return {
          success: true,
          data: undefined,
          error: null,
        };
      }

      return {
        success: false,
        error: response.error || 'Failed to verify email',
        data: null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error verifying email',
        data: null,
      };
    }
  }
}

// Create and export a singleton instance
export const authService = new AuthService();

// Export the class for testing or custom instances
export { AuthService };
