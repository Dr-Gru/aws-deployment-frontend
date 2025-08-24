import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { CheckCircle, ShoppingCart, CreditCard, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CheckoutFlowTest = () => {
  const { items, totalItems, totalAmount, addItem, clearCart } = useCart();
  const { code: currency } = useCurrency();

  const addTestProduct = () => {
    addItem({
      id: `test-${Date.now()}`,
      name: 'Test Product',
      price: 25.99,
      currency: currency,
      type: 'product',
      retailer_id: 'test-retailer',
      image_url: '/placeholder.svg'
    });
  };

  const addTestService = () => {
    addItem({
      id: `service-${Date.now()}`,
      name: 'Test Service',
      price: 45.00,
      currency: currency,
      type: 'service',
      vendor_id: 'test-vendor',
      duration_minutes: 60
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Cart & Checkout Flow Test</h1>
          <p className="text-muted-foreground">
            Test the complete cart and checkout functionality
          </p>
        </div>

        {/* Test Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Test Controls
            </CardTitle>
            <CardDescription>Add test items to your cart</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Button onClick={addTestProduct} variant="outline">
                Add Test Product ($25.99)
              </Button>
              <Button onClick={addTestService} variant="outline">
                Add Test Service ($45.00)
              </Button>
              <Button onClick={clearCart} variant="destructive">
                Clear Cart
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Cart Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Cart Status
              {totalItems > 0 && (
                <Badge variant="secondary">{totalItems} items</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <p className="text-muted-foreground">Your cart is empty. Add some test items above.</p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <div>
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {item.type} • ${item.price} • Qty: {item.quantity}
                        </p>
                      </div>
                      <Badge variant={item.type === 'product' ? 'default' : 'secondary'}>
                        {item.type}
                      </Badge>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total:</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button asChild className="flex-1">
                    <Link to="/cart">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      View Cart
                    </Link>
                  </Button>
                  <Button asChild className="flex-1">
                    <Link to="/checkout">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Checkout
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Flow Steps */}
        <Card>
          <CardHeader>
            <CardTitle>Checkout Flow Steps</CardTitle>
            <CardDescription>Follow these steps to test the complete flow</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Add Items to Cart</h4>
                  <p className="text-sm text-muted-foreground">
                    Use the test controls above to add products and services
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Navigate to Checkout</h4>
                  <p className="text-sm text-muted-foreground">
                    Items should persist when you navigate to the checkout page
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Complete Simulated Payment</h4>
                  <p className="text-sm text-muted-foreground">
                    Fill out the checkout form and complete the simulated payment
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  4
                </div>
                <div>
                  <h4 className="font-medium">Order Confirmation</h4>
                  <p className="text-sm text-muted-foreground">
                    Cart should only clear after payment success page is reached
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  5
                </div>
                <div>
                  <h4 className="font-medium">View Orders</h4>
                  <p className="text-sm text-muted-foreground">
                    Check client dashboard to see order history and retailer dashboard to manage orders
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expected Behavior */}
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              Expected Behavior
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-green-700">
            <p>✓ Cart items persist during navigation to checkout</p>
            <p>✓ Simulated payment creates order with "pending" status</p>
            <p>✓ Cart only clears after payment success confirmation</p>
            <p>✓ Orders appear in retailer dashboard with proper details</p>
            <p>✓ Retailer can update order status (confirmed → processing → shipped → delivered)</p>
            <p>✓ Status changes sync between client and retailer views</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};