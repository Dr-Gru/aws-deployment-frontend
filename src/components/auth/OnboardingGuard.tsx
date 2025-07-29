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
  const isOnOnboardingPage = location.pathname === '/onboarding';
  const isOnAuthPage = location.pathname === '/auth';
  
  // Define protected routes that require approved onboarding for business users
  const protectedBusinessRoutes = [
    '/dashboard',
    '/vendor',
    '/retailer', 
    '/manufacturer',
    '/admin' // In case business users somehow access admin routes
  ];
  
  const isOnProtectedBusinessRoute = protectedBusinessRoutes.some(route => 
    location.pathname.startsWith(route)
  );

  // If business user is on onboarding page but already approved, redirect to dashboard
  if (isBusinessUser && userProfile.onboarding_status === 'approved' && isOnOnboardingPage) {
    return <Navigate to="/dashboard" replace />;
  }

  // GLOBAL ONBOARDING GATE: Business users must have 'approved' status to access protected routes
  if (isBusinessUser && 
      userProfile.onboarding_status !== 'approved' && 
      isOnProtectedBusinessRoute && 
      !isOnAuthPage) {
    return <Navigate to="/onboarding" replace />;
  }

  // If business user with non-approved status tries to access any other protected content
  // BUT NEVER redirect if they're already on the onboarding page (prevents infinite loops)
  if (isBusinessUser && 
      userProfile.onboarding_status !== 'approved' && 
      !isOnOnboardingPage && 
      !isOnAuthPage &&
      location.pathname !== '/' && // Allow access to home page
      location.pathname !== '/search' && // Allow basic browsing
      location.pathname !== '/shop' && // Allow product browsing
      location.pathname !== '/services') { // Allow service browsing
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};