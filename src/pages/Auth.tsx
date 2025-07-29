import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AuthForm } from '@/components/auth/AuthForm';

const Auth = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Auth page navigation logic with debug logging
    
    console.log('🔄 Auth page navigation check:', {
      user: !!user,
      userProfile: !!userProfile,
      role: userProfile?.role,
      onboarding_status: userProfile?.onboarding_status
    });

    if (user && userProfile) {
      const businessRoles = ['vendor', 'retailer', 'manufacturer'];
      const isBusinessUser = businessRoles.includes(userProfile.role);
      
      if (isBusinessUser && userProfile.onboarding_status !== 'approved') {
        console.log('🚀 REDIRECTING business user to onboarding:', {
          role: userProfile.role,
          status: userProfile.onboarding_status
        });
        navigate('/onboarding');
      } else {
        console.log('🚀 REDIRECTING to dashboard:', {
          role: userProfile.role,
          status: userProfile.onboarding_status,
          isBusinessUser
        });
        navigate('/dashboard');
      }
    }
  }, [user, userProfile, navigate]);

  return <AuthForm />;
};

export default Auth;