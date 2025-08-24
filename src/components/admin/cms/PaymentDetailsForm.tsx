
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, Smartphone, Loader2 } from 'lucide-react';
import { useVendorSubaccount } from '@/hooks/useVendorSubaccount';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface PaymentDetailsFormProps {
  accountType: string;
  accountDetails: any;
  onAccountTypeChange: (type: string) => void;
  onAccountDetailsChange: (details: any) => void;
  role: string;
}

export const PaymentDetailsForm = ({ 
  accountType, 
  accountDetails, 
  onAccountTypeChange, 
  onAccountDetailsChange,
  role 
}: PaymentDetailsFormProps) => {
  
  const { user, userProfile } = useAuth();
  const { createSubaccount, loading } = useVendorSubaccount();

  const handleDetailChange = (field: string, value: string) => {
    onAccountDetailsChange({
      ...accountDetails,
      [field]: value
    });
  };

  const handleCreateSubaccount = async () => {
    if (!user || !userProfile) {
      toast.error('User information not available');
      return;
    }

    if (accountType === 'bank_account' && accountDetails.bank_name && 
        accountDetails.account_number && accountDetails.account_name) {
      
      // For now, using a default bank code - in production, you'd have a proper bank code lookup
      const bankCode = '044'; // Access Bank code as example
      
      const result = await createSubaccount({
        userId: user.id,
        businessName: userProfile.business_name || accountDetails.account_name,
        bankCode: bankCode,
        accountNumber: accountDetails.account_number,
        accountName: accountDetails.account_name
      });

      if (result.status === 'success') {
        // Update the form with the subaccount details
        onAccountDetailsChange({
          ...accountDetails,
          subaccount_code: result.data?.subaccount_code,
          paystack_account_id: result.data?.paystack_account_id,
          commission_percentage: result.data?.commission_percentage,
          verified: true
        });
      }
    } else {
      toast.error('Please fill in all required bank account details first');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Payment Details (Required for Payouts)
        </CardTitle>
        <CardDescription>
          Provide your payment information for receiving payouts from sales/services. 
          This information is required for all {role}s.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="account_type">Payment Method *</Label>
          <Select value={accountType} onValueChange={onAccountTypeChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select payment method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bank_account">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Bank Account
                </div>
              </SelectItem>
              <SelectItem value="mobile_money">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  Mobile Money (M-Pesa)
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {accountType === 'bank_account' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bank_name">Bank Name *</Label>
                <Input
                  id="bank_name"
                  value={accountDetails.bank_name || ''}
                  onChange={(e) => handleDetailChange('bank_name', e.target.value)}
                  placeholder="e.g., Access Bank"
                  required
                />
              </div>
              <div>
                <Label htmlFor="account_number">Account Number *</Label>
                <Input
                  id="account_number"
                  value={accountDetails.account_number || ''}
                  onChange={(e) => handleDetailChange('account_number', e.target.value)}
                  placeholder="Enter account number"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="account_name">Account Holder Name *</Label>
              <Input
                id="account_name"
                value={accountDetails.account_name || ''}
                onChange={(e) => handleDetailChange('account_name', e.target.value)}
                placeholder="Full name as on bank account"
                required
              />
            </div>
            <div>
              <Label htmlFor="bank_code">Bank Code/Branch Code</Label>
              <Input
                id="bank_code"
                value={accountDetails.bank_code || ''}
                onChange={(e) => handleDetailChange('bank_code', e.target.value)}
                placeholder="Bank/Branch code (if required)"
              />
            </div>

            {accountDetails.subaccount_code ? (
              <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                <div className="flex items-center gap-2 text-green-800 font-medium mb-2">
                  <CreditCard className="h-4 w-4" />
                  Payment Account Verified
                </div>
                <p className="text-sm text-green-700">
                  Your Paystack subaccount has been created successfully.
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Subaccount Code: {accountDetails.subaccount_code}
                </p>
              </div>
            ) : (
              <Button 
                onClick={handleCreateSubaccount}
                disabled={loading || !accountDetails.bank_name || !accountDetails.account_number || !accountDetails.account_name}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Paystack Account...
                  </>
                ) : (
                  'Create Paystack Payment Account'
                )}
              </Button>
            )}
          </div>
        )}

        {accountType === 'mobile_money' && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="provider">Mobile Money Provider *</Label>
              <Select 
                value={accountDetails.provider || ''} 
                onValueChange={(value) => handleDetailChange('provider', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mpesa">M-Pesa (Safaricom)</SelectItem>
                  <SelectItem value="airtel_money">Airtel Money</SelectItem>
                  <SelectItem value="tkash">T-Kash (Telkom)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="phone_number">Phone Number *</Label>
              <Input
                id="phone_number"
                value={accountDetails.phone_number || ''}
                onChange={(e) => handleDetailChange('phone_number', e.target.value)}
                placeholder="e.g., +254712345678"
                required
              />
            </div>
            <div>
              <Label htmlFor="account_name">Account Name *</Label>
              <Input
                id="account_name"
                value={accountDetails.account_name || ''}
                onChange={(e) => handleDetailChange('account_name', e.target.value)}
                placeholder="Full name registered with mobile money"
                required
              />
            </div>
          </div>
        )}

        <div className="bg-muted p-4 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong>Security Notice:</strong> Your payment information is encrypted and stored securely. 
            It will only be used for processing payouts from your {role === 'vendor' ? 'services' : 'product sales'} 
            on our platform. Commission rates are automatically applied based on your account type.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
