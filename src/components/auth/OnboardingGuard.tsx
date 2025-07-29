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
  
  // If business user with pending onboarding status, redirect to onboarding
  if (isBusinessUser && userProfile.onboarding_status === 'pending' && !isOnOnboardingPage) {
    return <Navigate to="/onboarding" replace />;
  }

  // If business user is on onboarding page but already approved, redirect to dashboard
  if (isBusinessUser && userProfile.onboarding_status === 'approved' && isOnOnboardingPage) {
    return <Navigate to="/dashboard" replace />;
  }

  // If business user has other onboarding statuses (rejected, revision_requested), 
  // allow access to onboarding page for resubmission
  if (isBusinessUser && 
      ['rejected', 'revision_requested'].includes(userProfile.onboarding_status || '') && 
      !isOnOnboardingPage) {
    return <Navigate to="/onboarding" replace />;
  }

  // If business user tries to access dashboard with non-approved status
  if (isBusinessUser && 
      userProfile.onboarding_status !== 'approved' && 
      location.pathname.startsWith('/dashboard')) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};