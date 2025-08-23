import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, Smartphone } from 'lucide-react';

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
  
  const handleDetailChange = (field: string, value: string) => {
    onAccountDetailsChange({
      ...accountDetails,
      [field]: value
    });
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
                  placeholder="e.g., Equity Bank"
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
            on our platform.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};