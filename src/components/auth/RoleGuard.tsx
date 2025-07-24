import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

type UserRole = 'client' | 'vendor' | 'retailer' | 'manufacturer' | 'admin';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  fallbackMessage?: string;
}

export const RoleGuard = ({ 
  children, 
  allowedRoles, 
  fallbackMessage = "You don't have permission to access this page." 
}: RoleGuardProps) => {
  const { userProfile, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!userProfile || !allowedRoles.includes(userProfile.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted-foreground mb-6">{fallbackMessage}</p>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Current role: <span className="font-medium">{userProfile?.role || 'Unknown'}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Required roles: <span className="font-medium">{allowedRoles.join(', ')}</span>
            </p>
          </div>
          <Button 
            onClick={() => navigate('/dashboard')} 
            className="mt-6"
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};