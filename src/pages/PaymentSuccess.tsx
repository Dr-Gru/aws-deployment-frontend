import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Home, ShoppingBag } from 'lucide-react';
import { MainHeader } from '@/components/layout/MainHeader';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { useCart } from '@/hooks/useCart';
import { supabase } from '@/integrations/supabase/client';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [paymentDetails, setPaymentDetails] = useState({
    reference: searchParams.get('reference') || '',
    trxref: searchParams.get('trxref') || '',
    orderId: searchParams.get('order_id') || '',
  });

  useEffect(() => {
    const verifyAndConfirmPayment = async () => {
      if (paymentDetails.orderId && paymentDetails.reference) {
        try {
          // Verify payment with backend
          const { data, error } = await supabase.functions.invoke('verify-paystack-payment', {
            body: {
              reference: paymentDetails.reference,
              orderId: paymentDetails.orderId
            }
          });

          if (error) {
            console.error('Payment verification error:', error);
            return;
          }

          if (data?.verified) {
            console.log('✅ Payment verified successfully');
            // Only clear cart after successful payment verification
            clearCart();
          } else {
            console.error('❌ Payment verification failed:', data);
          }
        } catch (error) {
          console.error('Error verifying payment:', error);
        }
      }
    };

    verifyAndConfirmPayment();
  }, [paymentDetails.orderId, paymentDetails.reference, clearCart]);

  return (
    <div className="min-h-screen bg-background">
      <MainHeader />
      <MainNavigation />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto mb-4">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <CardTitle className="text-2xl font-bold text-green-700">
                Payment Successful!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  Thank you for your payment. Your order has been confirmed.
                </p>
                {paymentDetails.reference && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm font-medium">Payment Reference:</p>
                    <p className="text-sm text-muted-foreground font-mono">
                      {paymentDetails.reference}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="text-sm text-muted-foreground">
                  <p>You will receive a confirmation email shortly.</p>
                  <p>For service bookings, the vendor will contact you to confirm your appointment.</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button asChild className="w-full">
                  <Link to="/dashboard">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    View My Orders
                  </Link>
                </Button>
                
                <Button variant="outline" asChild className="w-full">
                  <Link to="/">
                    <Home className="h-4 w-4 mr-2" />
                    Continue Shopping
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;