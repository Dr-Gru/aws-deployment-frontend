import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CreditCard, Plus, Settings, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface PaymentMethod {
  id: string;
  stripe_payment_method_id: string;
  card_brand: string;
  card_last4: string;
  card_exp_month: number;
  card_exp_year: number;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
}

const PaymentMethodManager = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchPaymentMethods();
    }
  }, [user]);

  const fetchPaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load payment methods",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const setDefaultPaymentMethod = async (paymentMethodId: string) => {
    try {
      // First, unset all existing defaults
      await supabase
        .from('payment_methods')
        .update({ is_default: false })
        .eq('user_id', user?.id);

      // Then set the new default
      const { error } = await supabase
        .from('payment_methods')
        .update({ is_default: true })
        .eq('id', paymentMethodId);

      if (error) throw error;

      // Update local state
      setPaymentMethods(prev => 
        prev.map(pm => ({
          ...pm,
          is_default: pm.id === paymentMethodId
        }))
      );

      toast({
        title: "Success",
        description: "Default payment method updated"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update default payment method",
        variant: "destructive"
      });
    }
  };

  const removePaymentMethod = async (paymentMethodId: string) => {
    try {
      const { error } = await supabase
        .from('payment_methods')
        .update({ is_active: false })
        .eq('id', paymentMethodId);

      if (error) throw error;

      setPaymentMethods(prev => 
        prev.filter(pm => pm.id !== paymentMethodId)
      );

      toast({
        title: "Success",
        description: "Payment method removed"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to remove payment method",
        variant: "destructive"
      });
    }
  };

  const getCardIcon = (brand: string) => {
    return <CreditCard className="h-4 w-4" />;
  };

  const hasDefaultPaymentMethod = paymentMethods.some(pm => pm.is_default && pm.is_active);

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Payment Methods</h2>
          <p className="text-muted-foreground">
            Manage payment methods for real-time commission deductions
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Payment Method
        </Button>
      </div>

      {!hasDefaultPaymentMethod && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-800">Payment Method Required</p>
                <p className="text-sm text-red-600">
                  As a {userProfile?.role}, you must have a default payment method for commission deductions. 
                  Your services/products cannot go live without a linked payment card.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {paymentMethods.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Payment Methods</h3>
              <p className="text-muted-foreground mb-4">
                Add a payment method to start accepting transactions
              </p>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Payment Method
              </Button>
            </CardContent>
          </Card>
        ) : (
          paymentMethods.map((method) => (
            <Card key={method.id} className={`border-2 ${method.is_default ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getCardIcon(method.card_brand)}
                    <div>
                      <p className="font-medium">
                        {method.card_brand.charAt(0).toUpperCase() + method.card_brand.slice(1)} •••• {method.card_last4}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Expires {method.card_exp_month.toString().padStart(2, '0')}/{method.card_exp_year}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {method.is_default && (
                      <Badge variant="default">Default</Badge>
                    )}
                    
                    {!method.is_default && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setDefaultPaymentMethod(method.id)}
                      >
                        Set Default
                      </Button>
                    )}
                    
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                    
                    {!method.is_default && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removePaymentMethod(method.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Commission Information</CardTitle>
          <CardDescription>
            How commission deductions work for your role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="font-medium">Your Role:</span>
              <Badge variant="outline">{userProfile?.role}</Badge>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                <strong>Real-time deduction:</strong> Commission is automatically deducted from your default payment method 
                immediately when transactions occur.
              </p>
              
              {userProfile?.role === 'vendor' && (
                <p className="text-sm text-muted-foreground">
                  • <strong>Service bookings:</strong> Commission deducted when clients book your services
                </p>
              )}
              
              {userProfile?.role === 'retailer' && (
                <p className="text-sm text-muted-foreground">
                  • <strong>Product purchases:</strong> Commission deducted when clients purchase your products
                </p>
              )}
              
              {userProfile?.role === 'manufacturer' && (
                <p className="text-sm text-muted-foreground">
                  • <strong>Restock orders:</strong> Commission deducted when retailers place orders
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentMethodManager;