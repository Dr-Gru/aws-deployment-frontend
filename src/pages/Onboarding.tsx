import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

const Onboarding = () => {
  const { user, userProfile, loading } = useAuth();

  console.log('Onboarding page state:', {
    loading,
    user: !!user,
    userProfile,
    onboarding_status: userProfile?.onboarding_status
  });

  // Show loading state while checking auth
  if (loading) {
    console.log('Onboarding: Still loading auth state');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect to auth if not logged in
  if (!user) {
    console.log('Onboarding: No user, redirecting to auth');
    return <Navigate to="/auth" replace />;
  }

  // Only allow business users to access onboarding
  const businessRoles = ['vendor', 'retailer', 'manufacturer'];
  const isBusinessUser = userProfile && businessRoles.includes(userProfile.role);
  
  console.log('Onboarding: User checks', {
    isBusinessUser,
    userRole: userProfile?.role,
    onboardingStatus: userProfile?.onboarding_status
  });
  
  // If not a business user, redirect to dashboard
  if (userProfile && !isBusinessUser) {
    console.log('Onboarding: Not business user, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  // If user is approved, redirect to dashboard
  if (userProfile?.onboarding_status === 'approved') {
    console.log('Onboarding: User approved, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  // Only show onboarding for business users with non-approved status
  if (isBusinessUser && userProfile.onboarding_status !== 'approved') {
    console.log('Onboarding: Showing onboarding form');
    return <OnboardingForm />;
  }

  // If we get here, still loading or waiting for profile
  console.log('Onboarding: Fallback loading state');
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
};

export default Onboarding;