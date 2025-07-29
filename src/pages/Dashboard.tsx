
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import ClientDashboard from './client/ClientDashboard';
import VendorDashboard from './vendor/VendorDashboard';
import RetailerDashboard from './retailer/RetailerDashboard';
import ManufacturerDashboard from './manufacturer/ManufacturerDashboard';
import AdminDashboard from './admin/AdminDashboard';

const Dashboard = () => {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
};

const DashboardContent = () => {
  const { userProfile, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Dashboard initialization and routing logic

    // If user is authenticated but has no profile, redirect to auth
    if (user && !userProfile) {
      navigate('/auth');
      return;
    }

    if (user && userProfile) {
      const businessRoles = ['vendor', 'retailer', 'manufacturer'];
      const isBusinessUser = businessRoles.includes(userProfile.role);
      
      // REMOVE THE DASHBOARD-LEVEL ONBOARDING REDIRECT
      // OnboardingGuard already handles this globally
      // This prevents the redirect loop
      
      // Role-based redirect logic ONLY for approved users
      const currentPath = window.location.pathname;
      const expectedPath = `/${userProfile.role}`;
      
      // If user is on /dashboard, redirect to their role-specific path
      if (currentPath === '/dashboard') {
        navigate(expectedPath);
      }
    }
  }, [user, userProfile, navigate]);

  const renderRoleDashboard = () => {
    if (!userProfile) {
      return (
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Loading...</h2>
          <p className="text-muted-foreground">Setting up your dashboard...</p>
        </div>
      );
    }

    switch (userProfile.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'vendor':
        return <VendorDashboard />;
      case 'retailer':
        return <RetailerDashboard />;
      case 'manufacturer':
        return <ManufacturerDashboard />;
      case 'client':
        return <ClientDashboard />;
      default:
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Welcome to Urembo Hub</h2>
            <p className="text-muted-foreground">Your role is not recognized. Please contact support.</p>
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {renderRoleDashboard()}
    </div>
  );
};

export default Dashboard;
