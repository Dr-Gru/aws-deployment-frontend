import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';

const Onboarding = () => {
  const { user, userProfile, loading } = useAuth();

  // Show loading state while checking auth
  if (loading) {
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

  // If user is approved, redirect to dashboard
  if (userProfile?.onboarding_status === 'approved') {
    return <Navigate to="/dashboard" replace />;
  }

  return <OnboardingForm />;
};

export default Onboarding;