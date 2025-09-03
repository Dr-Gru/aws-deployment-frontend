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
import { useNGNPayments } from '@/hooks/useNGNPayments';
import { useAuth } from '@/contexts/AuthContext';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { UserX, DollarSign } from 'lucide-react';

const checkoutSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  address: z.string().min(10, 'Please enter a complete address'),
  city: z.string().min(2, 'Please enter your city'),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const CheckoutForm = () => {
  const [processing, setProcessing] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  
  // Check URL parameters for checkout mode
  const urlParams = new URLSearchParams(window.location.search);
  const urlMode = urlParams.get('mode') as 'guest' | 'user' | null;
  const [checkoutMode, setCheckoutMode] = useState<'guest' | 'user'>(urlMode || 'user');
  
  const { items, getCartSummary, clearCart, getProductItems, getServiceItems } = useCart();
  const { initializePayment, loading, formatNGN } = useNGNPayments();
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
      // 🔍 CURRENCY LOGGING: Frontend checkout start
      console.log('🏁 CHECKOUT START - Currency tracking:', {
        systemCurrency: currency,
        totalAmount: totalAmount,
        cartItems: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          currency: item.currency,
          quantity: item.quantity
        })),
        cartSummary: getCartSummary(),
        timestamp: new Date().toISOString()
      });

      // Prepare cart items for order creation
      const cartItems = items.map(item => ({
        type: item.type || 'product' as 'product' | 'service',
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        vendor_id: item.vendor_id,
        staff_id: item.staff_id,
        // Ensure appointment_date is always set for services
        appointment_date: item.appointment_date || (item.type === 'service' ? new Date().toISOString() : undefined),
        duration_minutes: item.duration_minutes,
        currency: currency
      }));

      // 🔍 CURRENCY LOGGING: Order creation payload
      const orderPayload = {
        user_id: user?.id,
        cart_items: cartItems,
        customer_email: data.email,
        customer_phone: data.phone,
        shipping_address: {
          address: data.address,
          city: data.city,
        },
        notes: data.notes,
        currency: currency,
        total_amount: totalAmount
      };

      console.log('📦 ORDER CREATION - Currency payload:', {
        orderCurrency: orderPayload.currency,
        totalAmount: orderPayload.total_amount,
        cartItemsCurrencies: cartItems.map(item => ({ id: item.id, currency: item.currency })),
        timestamp: new Date().toISOString()
      });

      // Create order through secure edge function
      const { data: orderResult, error: orderError } = await supabase.functions.invoke('create-order', {
        body: orderPayload
      });

      if (orderError) {
        throw new Error(`Failed to create order: ${orderError.message}`);
      }

      if (!orderResult?.success) {
        throw new Error(orderResult?.error || 'Failed to create order');
      }

      const order = orderResult.order;

      // 🔍 CURRENCY LOGGING: Order created successfully
      console.log('✅ ORDER CREATED - Currency verification:', {
        orderId: order.id,
        orderCurrency: order.currency,
        orderTotalAmount: order.total_amount,
        requestedCurrency: currency,
        currencyMatch: order.currency === currency,
        timestamp: new Date().toISOString()
      });

      console.log(`🔒 Processing ${currency} payment for order:`, order.id);

      // 🔍 CURRENCY LOGGING: Payment initialization
      const paymentPayload = {
        orderId: order.id,
        amount: totalAmount,
        customerEmail: data.email,
        customerPhone: data.phone,
      };

      console.log('💳 PAYMENT INIT - Currency payload:', {
        ...paymentPayload,
        systemCurrency: currency,
        orderCurrency: order.currency,
        timestamp: new Date().toISOString()
      });

      // Process payment
      const paymentResult = await initializePayment(paymentPayload);

      // 🔍 CURRENCY LOGGING: Payment result
      console.log('💰 PAYMENT RESULT - Currency tracking:', {
        success: paymentResult.success,
        paymentUrl: paymentResult.payment_url,
        systemCurrency: currency,
        orderCurrency: order.currency,
        error: paymentResult.error,
        timestamp: new Date().toISOString()
      });

      if (paymentResult.success && paymentResult.payment_url) {
        toast({
          title: "Redirecting to payment",
          description: `Please complete your payment in ${currency}`,
        });
        
        // Clear cart before redirect
        clearCart();
        
        // 🔍 CURRENCY LOGGING: Final redirect
        console.log('🚀 PAYMENT REDIRECT - Final currency check:', {
          redirectingTo: paymentResult.payment_url,
          finalCurrency: currency,
          orderTotal: totalAmount,
          timestamp: new Date().toISOString()
        });
        
        // Redirect to Paystack payment page
        window.location.href = paymentResult.payment_url;
      } else {
        throw new Error(paymentResult.error || 'Payment processing failed');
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
                <span>Total ({currency})</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Notice */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-green-700">
            <DollarSign className="h-5 w-5" />
            <span className="font-medium">Payment in {currency}</span>
          </div>
          <p className="text-sm text-green-600 mt-1">
            All payments are processed securely in {currency} through our payment gateway.
          </p>
        </CardContent>
      </Card>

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
                    <FormLabel>Phone Number (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Phone number" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                    <p className="text-sm text-muted-foreground">
                      Phone number for payment notifications
                    </p>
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
                className="w-full bg-green-600 hover:bg-green-700" 
                size="lg"
                disabled={processing || loading}
              >
                {processing || loading ? (
                  "Processing..."
                ) : (
                  `Pay ${formatPrice(totalAmount)}`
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