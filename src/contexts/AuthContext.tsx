import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';
import { UserProfile, SignUpData, authService } from '@/services';
interface AuthContextType {
  user: UserProfile | null;
  session: UserProfile | null; // For compatibility, we'll use UserProfile as session
  loading: boolean;
  signUp: (email: string, password: string, userData?: Partial<SignUpData>) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  userRole: string | null;
  userProfile: UserProfile | null;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  // Fetch user profile when user changes - ALWAYS FRESH FROM DB
  const fetchUserProfile = useCallback(async () => {
    try {
      console.log('🔄 Fetching fresh profile from API');
      
      const response = await authService.getCurrentUserProfile();

      console.log('🔍 Profile fetch result:', {
        success: response.success,
        data: response.data ? {
          role: response.data.role,
          onboardingStatus: response.data.onboardingStatus,
          email: response.data.email
        } : null,
        error: response.error
      });

      if (!response.success) {
        console.error('❌ Error fetching profile:', response.error);
        setUserProfile(null);
        setUserRole(null);
        setUser(null);
        setSession(null);
        setLoading(false);
        return;
      }

      // CRITICAL: Never default to approved - keep exact DB state
      if (!response.data) {
        console.warn('⚠️ No profile found for user');
        setUserProfile(null);
        setUserRole(null);
        setUser(null);
        setSession(null);
      } else {
        // Log the exact status we're setting
        console.log('✅ Setting profile:', {
          role: response.data.role,
          onboardingStatus: response.data.onboardingStatus,
          isVerified: response.data.isVerified
        });
        
        // Check if onboarding status changed
        if (userProfile && userProfile.onboardingStatus !== response.data.onboardingStatus) {
          console.log('🔄 Onboarding status changed:', {
            from: userProfile.onboardingStatus,
            to: response.data.onboardingStatus
          });
        }
        
        setUserProfile(response.data);
        setUserRole(response.data.role || 'client');
        setUser(response.data);
        setSession(response.data);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Exception fetching user profile:', error);
      setUserProfile(null);
      setUserRole(null);
      setUser(null);
      setSession(null);
      setLoading(false);
    }
  }, [userProfile]);

  useEffect(() => {
    // Check for existing session on mount
    const checkAuthStatus = async () => {
      try {
        const isAuthenticated = await authService.isAuthenticated();
        
        if (isAuthenticated) {
          // User is authenticated, fetch their profile
          await fetchUserProfile();
        } else {
          // No authentication, clear state
          setUserProfile(null);
          setUserRole(null);
          setUser(null);
          setSession(null);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setUserProfile(null);
        setUserRole(null);
        setUser(null);
        setSession(null);
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [fetchUserProfile]);

  // Note: Real-time updates would need to be implemented with your backend's WebSocket/SSE solution
  // For now, profile updates will be reflected on next page refresh or manual refetch

  const signUp = async (email: string, password: string, userData: Partial<SignUpData> = {}) => {
    try {
      const signUpData = {
        email,
        password,
        fullName: userData.fullName || '',
        role: userData.role,
        businessName: userData.role === 'vendor' || userData.role === 'retailer' || userData.role === 'manufacturer' ? userData.businessName : undefined,
        businessPhone: userData.role === 'vendor' || userData.role === 'retailer' || userData.role === 'manufacturer' ? userData.businessPhone : undefined,
      };

      // console.log('signUpData',signUpData);
      // return;

      const response = await authService.signUp(signUpData);

      if (!response.success) {
        toast({
          title: "Sign Up Error",
          description: response.error || 'Failed to create account',
          variant: "destructive",
        });
        
        console.error('Signup error details:', response.error);
        return { error: new Error(response.error || 'Sign up failed') };
      } else {
        // Success - user is now authenticated
        toast({
          title: "Sign Up Successful",
          description: "Account created successfully! Welcome to Urembo Hub.",
        });

        // Update auth state with the new user data
        if (response.data) {
          setUserProfile(response.data.user);
          setUserRole(response.data.user.role);
          setUser(response.data.user);
          setSession(response.data.user);
        }
      }

      return { error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred during sign up';
      console.error('Signup catch error:', error);
      
      toast({
        title: "Sign Up Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error: error instanceof Error ? error : new Error(errorMessage) };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await authService.signIn({ email, password });

      if (!response.success) {
        toast({
          title: "Sign In Error",
          description: response.error || 'Failed to sign in',
          variant: "destructive",
        });
        return { error: new Error(response.error || 'Sign in failed') };
      }

      // Success - update auth state
      if (response.data) {
        setUserProfile(response.data.user);
        setUserRole(response.data.user.role);
        setUser(response.data.user);
        setSession(response.data.user);

        // Check onboarding status for business users
        const profile = response.data.user;
        const isBusinessUser = ['vendor', 'retailer', 'manufacturer'].includes(profile.role);
        
        if (isBusinessUser) {
          switch (profile.onboardingStatus) {
            case 'pending':
              toast({
                title: "Account Under Review",
                description: "Your business account is still pending approval. Please complete your onboarding or wait for admin review.",
                variant: "destructive",
              });
              break;
            case 'submitted':
              toast({
                title: "Application Under Review",
                description: "Your onboarding application is being reviewed by our team. You'll be notified once approved.",
                variant: "destructive",
              });
              break;
            case 'revision_requested':
              toast({
                title: "Additional Information Required",
                description: "Your application needs some updates. Please check your onboarding form.",
                variant: "destructive",
              });
              break;
            case 'rejected':
              toast({
                title: "Application Rejected",
                description: "Your business application was rejected. Please review feedback and resubmit.",
                variant: "destructive",
              });
              break;
            case 'approved':
              toast({
                title: "Welcome back!",
                description: `Welcome back to your ${profile.role} dashboard.`,
              });
              break;
            default:
              toast({
                title: "Account Setup Required",
                description: "Please complete your business account setup.",
                variant: "destructive",
              });
          }
        } else {
          // Regular client user
          toast({
            title: "Welcome back!",
            description: "You have successfully signed in.",
          });
        }
      }

      return { error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      toast({
        title: "Sign In Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error: error instanceof Error ? error : new Error(errorMessage) };
    }
  };

  const signOut = async () => {
    try {
      // Call the auth service to sign out
      const response = await authService.signOut();
      
      // Clear local state regardless of API response
      setUser(null);
      setSession(null);
      setUserRole(null);
      setUserProfile(null);
      
      if (response.success) {
        toast({
          title: "Signed Out",
          description: "You have been successfully signed out.",
        });
      } else {
        // Even if API call fails, we've cleared local state
        toast({
          title: "Signed Out",
          description: "You have been successfully signed out.",
        });
      }
    } catch (error) {
      console.error('Error signing out:', error);
      // Clear local state even if there's an error
      setUser(null);
      setSession(null);
      setUserRole(null);
      setUserProfile(null);
      
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    }
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    userRole,
    userProfile,
    refreshUserProfile: fetchUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};