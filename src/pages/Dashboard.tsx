
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/hooks/useAuth';
import ClientDashboard from './client/ClientDashboard';
import VendorDashboard from './vendor/VendorDashboard';
import RetailerDashboard from './retailer/RetailerDashboard';
import ManufacturerDashboard from './manufacturer/ManufacturerDashboard';
import AdminDashboard from './admin/AdminDashboard';

const Dashboard = () => {
  const { profile } = useAuth();

  const renderRoleDashboard = () => {
    switch (profile?.role) {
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
            <p className="text-muted-foreground">Loading your dashboard...</p>
          </div>
        );
    }
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8">
        {renderRoleDashboard()}
      </div>
    </ProtectedRoute>
  );
};

export default Dashboard;
