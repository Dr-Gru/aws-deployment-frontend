import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { UserCheck, UserX, LogIn, ShoppingCart } from 'lucide-react';

interface GuestCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGuestCheckout: () => void;
  onSignInCheckout: () => void;
}

export const GuestCheckoutModal = ({ 
  isOpen, 
  onClose, 
  onGuestCheckout, 
  onSignInCheckout 
}: GuestCheckoutModalProps) => {
  const [selectedOption, setSelectedOption] = useState<'guest' | 'signin' | null>(null);

  const handleProceed = () => {
    if (selectedOption === 'guest') {
      onGuestCheckout();
    } else if (selectedOption === 'signin') {
      onSignInCheckout();
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Choose Checkout Method
          </DialogTitle>
          <DialogDescription>
            How would you like to proceed with your order?
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Card 
            className={`cursor-pointer transition-all ${
              selectedOption === 'guest' 
                ? 'ring-2 ring-primary bg-primary/5' 
                : 'hover:bg-muted/50'
            }`}
            onClick={() => setSelectedOption('guest')}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <input
                    type="radio"
                    name="checkout-option"
                    value="guest"
                    checked={selectedOption === 'guest'}
                    onChange={() => setSelectedOption('guest')}
                    className="form-radio"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <UserX className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-medium">Continue as Guest</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Quick checkout without creating an account. You'll receive order updates via email.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                      Fast & Easy
                    </span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                      No Account Needed
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className={`cursor-pointer transition-all ${
              selectedOption === 'signin' 
                ? 'ring-2 ring-primary bg-primary/5' 
                : 'hover:bg-muted/50'
            }`}
            onClick={() => setSelectedOption('signin')}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <input
                    type="radio"
                    name="checkout-option"
                    value="signin"
                    checked={selectedOption === 'signin'}
                    onChange={() => setSelectedOption('signin')}
                    className="form-radio"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-medium">Sign In & Checkout</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Access your account to view order history, track deliveries, and manage preferences.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700">
                      Order History
                    </span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-700">
                      Saved Addresses
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleProceed}
            className="flex-1"
            disabled={!selectedOption}
          >
            {selectedOption === 'guest' && (
              <>
                <UserX className="h-4 w-4 mr-2" />
                Continue as Guest
              </>
            )}
            {selectedOption === 'signin' && (
              <>
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </>
            )}
            {!selectedOption && 'Choose Option'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};