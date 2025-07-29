import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AuthForm } from '@/components/auth/AuthForm';

const Auth = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && userProfile) {
      const businessRoles = ['vendor', 'retailer', 'manufacturer'];
      const isBusinessUser = businessRoles.includes(userProfile.role);
      
      console.log('Auth.tsx redirect logic:', {
        user: !!user,
        userProfile: userProfile,
        isBusinessUser,
        onboarding_status: userProfile.onboarding_status
      });
      
      if (isBusinessUser && userProfile.onboarding_status !== 'approved') {
        console.log('Redirecting to onboarding');
        navigate('/onboarding');
      } else {
        console.log('Redirecting to dashboard');
        navigate('/dashboard');
      }
    }
  }, [user, userProfile, navigate]);

  return <AuthForm />;
};

export default Auth;