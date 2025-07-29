import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AuthForm } from '@/components/auth/AuthForm';

const Auth = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Auth page navigation logic

    if (user && userProfile) {
      const businessRoles = ['vendor', 'retailer', 'manufacturer'];
      const isBusinessUser = businessRoles.includes(userProfile.role);
      
      if (isBusinessUser && userProfile.onboarding_status !== 'approved') {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, userProfile, navigate]);

  return <AuthForm />;
};

export default Auth;