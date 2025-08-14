import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCMSSettings } from '@/hooks/useCMSSettings';
import { ShoppingCart, Users, Shield } from 'lucide-react';

export const CheckoutSettingsManager = () => {
  const { settings, loading, updateSetting, getBooleanSetting } = useCMSSettings();
  const [isSaving, setIsSaving] = useState(false);

  const allowCheckoutWithoutLogin = getBooleanSetting('allow_checkout_without_login');

  const handleToggleCheckoutSetting = async (checked: boolean) => {
    setIsSaving(true);
    await updateSetting('allow_checkout_without_login', checked.toString());
    setIsSaving(false);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-8 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Checkout Settings</h2>
        <p className="text-muted-foreground">
          Configure checkout and payment options for your platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Guest Checkout
          </CardTitle>
          <CardDescription>
            Control whether users can purchase products and book services without creating an account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="guest-checkout" className="text-base">
                Allow Checkout Without Sign-in
              </Label>
              <p className="text-sm text-muted-foreground">
                When enabled, users can complete purchases and bookings as guests
              </p>
            </div>
            <Switch
              id="guest-checkout"
              checked={allowCheckoutWithoutLogin}
              onCheckedChange={handleToggleCheckoutSetting}
              disabled={isSaving}
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Security & Privacy Implications
            </h4>
            
            <div className="grid gap-4 text-sm">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <h5 className="font-medium text-green-800 mb-1">When Enabled:</h5>
                <ul className="text-green-700 space-y-1">
                  <li>• Faster checkout process for users</li>
                  <li>• Higher conversion rates</li>
                  <li>• Guest users can complete purchases immediately</li>
                </ul>
              </div>
              
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <h5 className="font-medium text-amber-800 mb-1">When Disabled:</h5>
                <ul className="text-amber-700 space-y-1">
                  <li>• Users must create accounts before purchasing</li>
                  <li>• Better customer data collection</li>
                  <li>• Enhanced order tracking and support</li>
                </ul>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Current Status
            </h4>
            
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  Guest Checkout Status:
                </span>
                <span className={`px-2 py-1 rounded text-sm font-medium ${
                  allowCheckoutWithoutLogin 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {allowCheckoutWithoutLogin ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {allowCheckoutWithoutLogin 
                  ? 'Users can purchase products and book services without signing in'
                  : 'Users must create an account and sign in before making purchases'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};