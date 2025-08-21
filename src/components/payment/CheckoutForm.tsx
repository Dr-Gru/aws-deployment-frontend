import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PaymentProviderSelector } from './PaymentProviderSelector';
import { GuestCheckoutModal } from '@/components/checkout/GuestCheckoutModal';
import { useCart } from '@/hooks/useCart';
import { usePayments, PaymentProvider } from '@/hooks/usePayments';
import { useAuth } from '@/contexts/AuthContext';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { UserX } from 'lucide-react';

const checkoutSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  address: z.string().min(10, 'Please enter a complete address'),
  city: z.string().min(2, 'Please enter your city'),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const CheckoutForm = () => {
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>();
  const [processing, setProcessing] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  
  // Check URL parameters for checkout mode
  const urlParams = new URLSearchParams(window.location.search);
  const urlMode = urlParams.get('mode') as 'guest' | 'user' | null;
  const [checkoutMode, setCheckoutMode] = useState<'guest' | 'user'>(urlMode || 'user');
  
  const { items, getCartSummary, clearCart, getProductItems, getServiceItems } = useCart();
  const { processPayment, loading } = usePayments();
  const { user, userProfile } = useAuth();
  const { getBooleanSetting } = useCMSSettings();
  const { currency, formatPrice } = useGlobalCurrency();
  
  const { totalAmount } = getCartSummary();
  const productItems = getProductItems();
  const serviceItems = getServiceItems();
  const allowGuestCheckout = getBooleanSetting('allow_checkout_without_login');

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: user?.email || '',
      phone: userProfile?.phone || '',
      address: userProfile?.business_address || '',
      city: '',
      notes: '',
    },
  });

  const onSubmit = async (data: CheckoutFormData) => {
    if (!selectedProvider) {
      toast({
        title: "Payment method required",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart before checkout",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);

    try {
      // Create order in database
      const orderData = {
        user_id: user?.id || null,
        total_amount: totalAmount,
        currency: currency,
        customer_email: data.email,
        customer_phone: data.phone,
        shipping_address: {
          address: data.address,
          city: data.city,
        },
        notes: data.notes,
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (orderError) {
        throw new Error(`Failed to create order: ${orderError.message}`);
      }

      // Create order items for products
      if (productItems.length > 0) {
        const orderItems = productItems.map(item => ({
          order_id: order.id,
          product_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
        }));

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems);

        if (itemsError) {
          throw new Error(`Failed to create order items: ${itemsError.message}`);
        }
      }

      // Create service appointments for services
      if (serviceItems.length > 0) {
        const serviceAppointments = serviceItems.map(item => ({
          order_id: order.id,
          service_id: item.id,
          vendor_id: item.vendor_id,
          staff_id: item.staff_id,
          appointment_date: item.appointment_date,
          duration_minutes: item.duration_minutes,
          service_price: item.price,
          currency: item.currency,
          status: 'pending',
        }));

        const { error: serviceError } = await supabase
          .from('service_appointments')
          .insert(serviceAppointments);

        if (serviceError) {
          throw new Error(`Failed to create service appointments: ${serviceError.message}`);
        }
      }

      // For demo purposes, simulate payment success immediately
      const paymentResult = {
        success: true,
        payment_provider: selectedProvider,
        session_id: `sim_${Date.now()}`,
        reference: `REF_${Date.now()}`
      };

      if (paymentResult.success) {
        // Update order status to pending confirmation
        const { error: updateError } = await supabase
          .from('orders')
          .update({ status: 'pending_confirmation' })
          .eq('id', order.id);

        if (updateError) {
          console.warn('Failed to update order status:', updateError);
        }

        toast({
          title: "Payment successful!",
          description: "Your order has been placed and payment confirmed",
        });

        // Redirect to payment success page with order details
        const successUrl = `/payment-success?order_id=${order.id}&reference=${paymentResult.reference}`;
        window.location.href = successUrl;
      }

    } catch (error) {
      console.error('Checkout error:', error);
      toast({
        title: "Checkout failed",
        description: error instanceof Error ? error.message : "An error occurred during checkout",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckoutClick = () => {
    // If URL already specifies the mode, don't show modal
    if (urlMode) return;
    
    if (!user && allowGuestCheckout) {
      setShowGuestModal(true);
    } else if (!user) {
      // Redirect to login if guest checkout is not allowed
      window.location.href = '/auth?redirect=' + encodeURIComponent('/checkout');
    } else {
      // User is logged in, proceed normally
      setCheckoutMode('user');
    }
  };

  const handleGuestCheckout = () => {
    setCheckoutMode('guest');
    setShowGuestModal(false);
  };

  const handleSignInCheckout = () => {
    window.location.href = '/auth?redirect=' + encodeURIComponent('/checkout');
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your cart is empty</CardTitle>
          <CardDescription>
            Add some products to your cart to proceed with checkout
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Check if we need to show guest checkout modal
  const shouldShowCheckoutForm = user || (!user && allowGuestCheckout && checkoutMode === 'guest');

  if (!user && !allowGuestCheckout) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sign In Required</CardTitle>
          <CardDescription>
            You need to sign in to complete your purchase
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <a href="/auth?redirect=/checkout">Sign In to Continue</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Show guest modal only if user is not logged in, guest checkout is allowed, 
  // checkout mode is 'user', and URL mode is not already specified
  if (!user && allowGuestCheckout && checkoutMode === 'user' && !urlMode && !showGuestModal) {
    setTimeout(() => setShowGuestModal(true), 100);
  }

  return (
    <div className="space-y-6">
      {/* Guest Checkout Notice */}
      {!user && checkoutMode === 'guest' && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-blue-700">
              <UserX className="h-5 w-5" />
              <span className="font-medium">Checking out as guest</span>
            </div>
            <p className="text-sm text-blue-600 mt-1">
              You'll receive order updates via email. Create an account for better order tracking.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {productItems.map((item) => (
              <div key={`product-${item.id}`} className="flex justify-between">
                <span>{item.name} x {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            {serviceItems.map((item) => (
              <div key={`service-${item.id}`} className="flex justify-between">
                <span>{item.name} (Service)</span>
                <span>{formatPrice(item.price)}</span>
              </div>
            ))}
            <div className="border-t pt-2 font-semibold">
              <div className="flex justify-between">
                <span>Total</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Provider Selection */}
      <PaymentProviderSelector
        currency={currency}
        onProviderSelect={setSelectedProvider}
        selectedProvider={selectedProvider}
      />

      {/* Show checkout form only when appropriate */}
      {shouldShowCheckoutForm && (
        <>
          {/* Checkout Form */}
          <Card>
            <CardHeader>
              <CardTitle>Checkout Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input placeholder="your@email.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Phone Number {selectedProvider === 'mpesa' && <span className="text-red-500">*</span>}
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="+254 700 000 000" 
                        {...field} 
                        required={selectedProvider === 'mpesa'}
                      />
                    </FormControl>
                    <FormMessage />
                    {selectedProvider === 'mpesa' && (
                      <p className="text-sm text-muted-foreground">
                        Required for M-Pesa payments
                      </p>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipping Address</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter your full address" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="Your city" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any special instructions..." 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={processing || loading || !selectedProvider}
              >
                {processing || loading ? (
                  "Processing..."
                ) : (
                  `Pay ${formatPrice(totalAmount)} (Test)`
                )}
              </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </>
      )}

      <GuestCheckoutModal
        isOpen={showGuestModal}
        onClose={() => setShowGuestModal(false)}
        onGuestCheckout={handleGuestCheckout}
        onSignInCheckout={handleSignInCheckout}
      />
    </div>
  );
};