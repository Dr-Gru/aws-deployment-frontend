import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';
import { UserProfile } from '@/types';

const Onboarding = () => {
  const { user, userProfile, loading } = useAuth();

  // DEBUG: Onboarding page state
  console.log('📄 Onboarding Page:', {
    loading,
    user: !!user,
    userProfile: !!userProfile,
    role: userProfile?.role,
    onboardingStatus: userProfile?.onboardingStatus,
    pathname: window.location.pathname,
    userProfiler: userProfile,
    userr: user
  });

  // Show loading state while checking auth and profile
  if (loading || (user && !userProfile)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect to auth if not logged in
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Only allow business users to access onboarding
  const businessRoles = ['vendor', 'retailer', 'manufacturer'];
  const isBusinessUser = userProfile && businessRoles.includes(userProfile.role);
  
  // If not a business user, redirect to dashboard
  if (userProfile && !isBusinessUser) {
    return <Navigate to="/dashboard" replace />;
  }

  // If user is approved, redirect to dashboard
  if (userProfile && (userProfile as UserProfile).onboardingStatus === 'approved') {
    return <Navigate to="/dashboard" replace />;
  }

  // Only show onboarding for business users with non-approved status
  if (isBusinessUser && userProfile && (userProfile as UserProfile).onboardingStatus !== 'approved') {
    return <OnboardingForm />;
  }

  // If we get here, still loading or waiting for profile
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
};

export default Onboarding;