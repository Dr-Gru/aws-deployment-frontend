import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertCircle, CreditCard, Smartphone, Building, Plus, Check, Settings } from 'lucide-react';
import { useFinancialOperations } from '@/hooks/useFinancialOperations';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface PaymentAccountFormData {
  account_type: 'bank' | 'mobile_money' | 'card';
  provider: string;
  account_data: any;
}

export const PaymentAccountSetup = () => {
  const { paymentAccounts, addPaymentAccount, setDefaultPaymentAccount, loading } = useFinancialOperations();
  const { userProfile } = useAuth();
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [formData, setFormData] = useState<PaymentAccountFormData>({
    account_type: 'bank',
    provider: 'paystack',
    account_data: {}
  });

  const hasDefaultAccount = paymentAccounts.some(account => account.is_default);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await addPaymentAccount({
        ...formData,
        is_default: paymentAccounts.length === 0, // First account becomes default
        is_verified: false,
        provider_account_id: `temp_${Date.now()}` // Will be updated by backend
      });
      
      setIsAddingAccount(false);
      setFormData({
        account_type: 'bank',
        provider: 'paystack',
        account_data: {}
      });
    } catch (error) {
      console.error('Error adding payment account:', error);
    }
  };

  const renderAccountForm = () => {
    switch (formData.account_type) {
      case 'bank':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="account_number">Account Number</Label>
                <Input
                  id="account_number"
                  value={formData.account_data.account_number || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    account_data: { ...prev.account_data, account_number: e.target.value }
                  }))}
                  placeholder="1234567890"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bank_code">Bank</Label>
                <Select
                  value={formData.account_data.bank_code || ''}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    account_data: { ...prev.account_data, bank_code: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Bank" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="011">First Bank</SelectItem>
                    <SelectItem value="058">GTBank</SelectItem>
                    <SelectItem value="030">Heritage Bank</SelectItem>
                    <SelectItem value="070">Fidelity Bank</SelectItem>
                    <SelectItem value="032">Union Bank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="account_name">Account Name</Label>
              <Input
                id="account_name"
                value={formData.account_data.account_name || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  account_data: { ...prev.account_data, account_name: e.target.value }
                }))}
                placeholder="John Doe"
                required
              />
            </div>
          </>
        );
      
      case 'mobile_money':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="phone_number">Phone Number</Label>
              <Input
                id="phone_number"
                value={formData.account_data.phone_number || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  account_data: { ...prev.account_data, phone_number: e.target.value }
                }))}
                placeholder="+234XXXXXXXXXX"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="provider_type">Mobile Money Provider</Label>
              <Select
                value={formData.account_data.provider_type || ''}
                onValueChange={(value) => setFormData(prev => ({
                  ...prev,
                  account_data: { ...prev.account_data, provider_type: value }
                }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mpesa">M-Pesa</SelectItem>
                  <SelectItem value="airtel_money">Airtel Money</SelectItem>
                  <SelectItem value="mtn_momo">MTN MoMo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        );
      
      case 'card':
        return (
          <div className="text-center p-6 bg-muted rounded-lg">
            <CreditCard className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Card details will be securely collected via Paystack
            </p>
          </div>
        );
      
      default:
        return null;
    }
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'bank': return <Building className="h-4 w-4" />;
      case 'mobile_money': return <Smartphone className="h-4 w-4" />;
      case 'card': return <CreditCard className="h-4 w-4" />;
      default: return <CreditCard className="h-4 w-4" />;
    }
  };

  const formatAccountDisplay = (account: any) => {
    switch (account.account_type) {
      case 'bank':
        return `${account.account_data.bank_code} - ••••${account.account_data.account_number?.slice(-4)}`;
      case 'mobile_money':
        return `${account.account_data.provider_type} - ${account.account_data.phone_number}`;
      case 'card':
        return `•••• •••• •••• ${account.account_data.last4}`;
      default:
        return 'Unknown Account';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Payment Accounts</h2>
          <p className="text-muted-foreground">
            Manage your payout destinations for commission-free earnings
          </p>
        </div>
        
        <Dialog open={isAddingAccount} onOpenChange={setIsAddingAccount}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Account
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Payment Account</DialogTitle>
              <DialogDescription>
                Add a payout destination for your earnings
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="account_type">Account Type</Label>
                <Select
                  value={formData.account_type}
                  onValueChange={(value: 'bank' | 'mobile_money' | 'card') => 
                    setFormData(prev => ({ ...prev, account_type: value, account_data: {} }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank">Bank Account</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                    <SelectItem value="card">Card (for refunds only)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {renderAccountForm()}

              <div className="flex gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsAddingAccount(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Add Account
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!hasDefaultAccount && paymentAccounts.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Set Default Account</p>
                <p className="text-sm text-yellow-600">
                  Choose a default account for automatic payouts
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {paymentAccounts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Payment Accounts</h3>
              <p className="text-muted-foreground mb-4">
                Add a payment account to receive your earnings
              </p>
              <Button onClick={() => setIsAddingAccount(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Account
              </Button>
            </CardContent>
          </Card>
        ) : (
          paymentAccounts.map((account) => (
            <Card key={account.id} className={`border-2 ${account.is_default ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getAccountIcon(account.account_type)}
                    <div>
                      <p className="font-medium capitalize">
                        {account.account_type.replace('_', ' ')} Account
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatAccountDisplay(account)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {account.is_verified && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        <Check className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                    
                    {account.is_default && (
                      <Badge variant="default">Default</Badge>
                    )}
                    
                    {!account.is_default && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setDefaultPaymentAccount(account.id)}
                      >
                        Set Default
                      </Button>
                    )}
                    
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payout Information</CardTitle>
          <CardDescription>
            How payouts work for {userProfile?.role}s
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="font-medium">Your Role:</span>
              <Badge variant="outline" className="capitalize">{userProfile?.role}</Badge>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                <strong>Automatic Payouts:</strong> Funds are automatically transferred to your default account
                after transactions are completed and commission is deducted.
              </p>
              
              {userProfile?.role === 'vendor' && (
                <p className="text-sm text-muted-foreground">
                  • <strong>Service Completion:</strong> Funds released after client confirms service completion
                </p>
              )}
              
              {userProfile?.role === 'retailer' && (
                <p className="text-sm text-muted-foreground">
                  • <strong>Order Delivery:</strong> Funds released after successful product delivery
                </p>
              )}
              
              {userProfile?.role === 'manufacturer' && (
                <p className="text-sm text-muted-foreground">
                  • <strong>Restock Fulfillment:</strong> Funds released after completing retailer orders
                </p>
              )}
              
              <p className="text-sm text-muted-foreground">
                • <strong>Dispute Protection:</strong> Clients can dispute transactions; funds held until resolution
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};