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
  
  const isOnAllowedPublicRoute = allowedPublicRoutes.some(route => 
    location.pathname === route || (route === '/' && location.pathname === '/')
  );

  // If business user is on onboarding page but already approved, redirect to dashboard
  if (isBusinessUser && userProfile.onboarding_status === 'approved' && isOnOnboardingPage) {
    return <Navigate to="/dashboard" replace />;
  }

  // CRITICAL GLOBAL ONBOARDING GATE: 
  // Business users with non-approved status can ONLY access public routes
  if (isBusinessUser && 
      userProfile.onboarding_status !== 'approved' && 
      !isOnAllowedPublicRoute && 
      !isOnAuthPage &&
      !isOnOnboardingPage) {
    console.log('OnboardingGuard: Redirecting business user to onboarding', {
      role: userProfile.role,
      status: userProfile.onboarding_status,
      currentPath: location.pathname
    });
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};