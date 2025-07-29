import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface OnboardingGuardProps {
  children: React.ReactNode;
}

export const OnboardingGuard = ({ children }: OnboardingGuardProps) => {
  const { userProfile, loading } = useAuth();
  const location = useLocation();

  // Show loading state while checking user profile
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If no user profile, let ProtectedRoute handle auth redirect
  if (!userProfile) {
    return <>{children}</>;
  }

  const businessRoles = ['vendor', 'retailer', 'manufacturer'];
  const isBusinessUser = businessRoles.includes(userProfile.role);
  const isOnboardingPage = location.pathname === '/onboarding';
  
  // DEBUG: Critical onboarding flow debugging
  console.log('🔍 OnboardingGuard:', {
    pathname: location.pathname,
    loading,
    userProfile: !!userProfile,
    role: userProfile?.role,
    onboarding_status: userProfile?.onboarding_status,
    isBusinessUser,
    isOnboardingPage
  });
  
  // Define allowed routes for business users without approved status (public browsing only)
  const allowedPublicRoutes = [
    '/',
    '/auth',
    '/onboarding',
    '/browse',
    '/shop', 
    '/search',
    '/services',
    '/live-shopping'
  ];
  
  // Define all dashboard/protected routes that require approval
  const protectedRoutes = [
    '/dashboard',
    '/admin',
    '/vendor',
    '/retailer',
    '/manufacturer',
    '/client',
    '/products',
    '/staff',
    '/appointments',
    '/checkout'
  ];
  
  const isOnAllowedPublicRoute = allowedPublicRoutes.some(route => 
    location.pathname === route || location.pathname.startsWith(route + '/')
  );
  
  const isOnProtectedRoute = protectedRoutes.some(route => 
    location.pathname.startsWith(route)
  );

  // If business user is on onboarding page but already approved, redirect to dashboard
  if (isBusinessUser && userProfile.onboarding_status === 'approved' && isOnboardingPage) {
    return <Navigate to="/dashboard" replace />;
  }

  // CRITICAL GLOBAL ONBOARDING GATE: 
  // Business users MUST have EXPLICITLY approved status for protected routes
  if (isBusinessUser && isOnProtectedRoute) {
    // STRICT CHECK: Only allow if status is EXACTLY 'approved'
    if (userProfile.onboarding_status !== 'approved') {
      console.log('🚫 BLOCKING ACCESS: Business user without approved status', {
        role: userProfile.role,
        status: userProfile.onboarding_status,
        route: location.pathname
      });
      return <Navigate to="/onboarding" replace />;
    }
    
    // Additional verification log for approved access
    console.log('✅ ALLOWING ACCESS: Business user with approved status', {
      role: userProfile.role,
      status: userProfile.onboarding_status,
      route: location.pathname
    });
  }

  return <>{children}</>;
};