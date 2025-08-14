import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, userData?: any) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  userRole: string | null;
  userProfile: any | null;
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
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  // Fetch user profile when user changes - ALWAYS FRESH FROM DB
  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('🔄 Fetching fresh profile for user:', userId);
      
      // Force fresh fetch from database (bypass any cache)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      console.log('🔍 Profile fetch result:', {
        userId,
        data: data ? {
          role: data.role,
          onboarding_status: data.onboarding_status,
          email: data.email
        } : null,
        error
      });

      if (error) {
        console.error('❌ Error fetching profile:', error);
        setUserProfile(null);
        setUserRole(null);
        setLoading(false);
        return;
      }

      // CRITICAL: Never default to approved - keep exact DB state
      if (!data) {
        console.warn('⚠️ No profile found for user:', userId);
        setUserProfile(null);
        setUserRole(null);
      } else {
        // Log the exact status we're setting
        console.log('✅ Setting profile:', {
          role: data.role,
          onboarding_status: data.onboarding_status,
          is_verified: data.is_verified
        });
        setUserProfile(data);
        setUserRole(data.role || 'client');
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Exception fetching user profile:', error);
      setUserProfile(null);
      setUserRole(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Keep loading true until profile is fetched
          fetchUserProfile(session.user.id);
        } else {
          setUserProfile(null);
          setUserRole(null);
          setLoading(false);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Set up real-time subscription for profile updates
  useEffect(() => {
    if (!user) return;

    const profileSubscription = supabase
      .channel('profile-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`
        },
        (payload) => {
          console.log('🔄 Profile updated realtime:', {
            old: payload.old?.onboarding_status,
            new: payload.new?.onboarding_status,
            role: payload.new?.role
          });
          // Update the profile with the new data
          setUserProfile(payload.new);
          setUserRole(payload.new?.role || 'client');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(profileSubscription);
    };
  }, [user]);

  const signUp = async (email: string, password: string, userData: any = {}) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: userData
        }
      });

      if (error) {
        let errorMessage = error.message;
        
        // Handle specific error cases with user-friendly messages
        if (error.message.includes('duplicate key') || error.message.includes('already exists')) {
          errorMessage = 'An account with this email address already exists. Please try signing in instead.';
        } else if (error.message.includes('database error saving new user')) {
          errorMessage = 'There was an issue creating your account. Please try again or contact support.';
        } else if (error.message.includes('Invalid email')) {
          errorMessage = 'Please enter a valid email address.';
        } else if (error.message.includes('Password should be at least')) {
          errorMessage = 'Password must be at least 6 characters long.';
        }
        
        toast({
          title: "Sign Up Error",
          description: errorMessage,
          variant: "destructive",
        });
        
        console.error('Signup error details:', error);
      } else {
        // Check if user was created but needs email confirmation
        const needsConfirmation = !data.user?.email_confirmed_at;
        
        toast({
          title: "Sign Up Successful",
          description: needsConfirmation 
            ? "Please check your email to confirm your account."
            : "Account created successfully! You can now sign in.",
        });
      }

      return { error };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred during sign up';
      console.error('Signup catch error:', error);
      
      toast({
        title: "Sign Up Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast({
          title: "Sign In Error",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      // After successful login, check the user's onboarding status
      if (data.user) {
        // Wait a moment for the profile to be fetched
        setTimeout(async () => {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('role, onboarding_status, is_verified, business_name')
            .eq('id', data.user.id)
            .maybeSingle();

          if (profileError) {
            console.error('Error fetching profile during login:', profileError);
            return;
          }

          if (profile) {
            const isBusinessUser = ['vendor', 'retailer', 'manufacturer'].includes(profile.role);
            
            // Check onboarding status for business users
            if (isBusinessUser) {
              switch (profile.onboarding_status) {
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
        }, 500); // Small delay to ensure profile is fetched
      }

      return { error };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      toast({
        title: "Sign In Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error };
    }
  };

  const signOut = async () => {
    try {
      // Clear local state first
      setUser(null);
      setSession(null);
      setUserRole(null);
      setUserProfile(null);
      
      // Then attempt to sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      // Handle sign out gracefully - don't show error for missing sessions
      if (error && !error.message.includes('Session not found') && !error.message.includes('session id')) {
        console.error('Sign out error:', error);
        toast({
          title: "Sign Out Error",
          description: error.message,
          variant: "destructive",
        });
      } else {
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
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};