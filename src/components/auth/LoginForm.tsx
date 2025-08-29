import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface MockCredentials {
  email: string;
  password: string;
  role: string;
}

// const mockCredentials: MockCredentials[] = [
//   { email: 'admin@urembo.com', password: 'admin123', role: 'Admin' },
//   { email: 'vendor@urembo.com', password: 'vendor123', role: 'Vendor' },
//   { email: 'retailer@urembo.com', password: 'retail123', role: 'Retailer' },
//   { email: 'manufacturer@urembo.com', password: 'manu123', role: 'Manufacturer' },
//   { email: 'client@urembo.com', password: 'client123', role: 'Client' }
// ];

export const LoginForm = () => {
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(formData.email, formData.password);
      if (!error) {
        // Success will be handled by auth state change and redirect
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMockLogin = (credentials: MockCredentials) => {
    setFormData({ email: credentials.email, password: credentials.password });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Sign in to your Urembo Hub account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-sm">Demo Credentials</CardTitle>
          <CardDescription className="text-xs">Click to auto-fill login form</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {mockCredentials.map((cred, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              className="w-full justify-start text-xs"
              onClick={() => handleMockLogin(cred)}
              type="button"
            >
              {cred.role}: {cred.email}
            </Button>
          ))}
        </CardContent>
      </Card> */}
    </div>
  );
};