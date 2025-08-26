import React, { useState } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Edit, DollarSign, Globe } from 'lucide-react';
import { useAdminCurrency } from '@/hooks/useAdminCurrency';
import { Skeleton } from '@/components/ui/skeleton';

const AVAILABLE_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: '₵' },
  { code: 'XOF', name: 'West African CFA Franc', symbol: 'CFA' },
  { code: 'XAF', name: 'Central African CFA Franc', symbol: 'FCFA' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
];

interface CurrencyFormData {
  currency_code: string;
  currency_name: string;
  currency_symbol: string;
  exchange_rate: number;
  is_active: boolean;
}

export const CurrencyManagement: React.FC = () => {
  const { 
    currencies, 
    defaultCurrency, 
    loading, 
    updateDefaultCurrency, 
    updateExchangeRate,
    addCurrency,
    toggleCurrencyStatus 
  } = useAdminCurrency();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState<string | null>(null);
  const [editRate, setEditRate] = useState('');
  const [formData, setFormData] = useState<CurrencyFormData>({
    currency_code: '',
    currency_name: '',
    currency_symbol: '',
    exchange_rate: 1,
    is_active: true
  });

  const handleCurrencySelect = (currencyCode: string) => {
    const selected = AVAILABLE_CURRENCIES.find(c => c.code === currencyCode);
    if (selected) {
      setFormData({
        currency_code: selected.code,
        currency_name: selected.name,
        currency_symbol: selected.symbol,
        exchange_rate: 1,
        is_active: true
      });
    }
  };

  const handleAddCurrency = async () => {
    if (!formData.currency_code || !formData.currency_name || !formData.currency_symbol) {
      return;
    }

    await addCurrency({
      currency_code: formData.currency_code,
      currency_name: formData.currency_name,
      currency_symbol: formData.currency_symbol,
      exchange_rate: formData.exchange_rate,
      is_default: false,
      is_active: formData.is_active
    });

    setIsAddDialogOpen(false);
    setFormData({
      currency_code: '',
      currency_name: '',
      currency_symbol: '',
      exchange_rate: 1,
      is_active: true
    });
  };

  const handleUpdateExchangeRate = async (currencyId: string) => {
    const rate = parseFloat(editRate);
    if (isNaN(rate) || rate <= 0) return;

    await updateExchangeRate(currencyId, rate);
    setEditingCurrency(null);
    setEditRate('');
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeCurrencies = currencies.filter(c => c.is_active);
  const inactiveCurrencies = currencies.filter(c => !c.is_active);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Currency Management
            </h3>
            <p className="text-sm text-muted-foreground">
              Manage supported currencies and exchange rates
            </p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Currency
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Currency</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currency-select">Select Currency</Label>
                  <Select onValueChange={handleCurrencySelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {AVAILABLE_CURRENCIES
                        .filter(curr => !currencies.some(c => c.currency_code === curr.code))
                        .map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.code} - {currency.name} ({currency.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {formData.currency_code && (
                  <>
                    <div>
                      <Label htmlFor="exchange-rate">Exchange Rate (to USD)</Label>
                      <Input
                        id="exchange-rate"
                        type="number"
                        step="0.0001"
                        value={formData.exchange_rate}
                        onChange={(e) => setFormData({
                          ...formData,
                          exchange_rate: parseFloat(e.target.value) || 1
                        })}
                        placeholder="1.0000"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is-active"
                        checked={formData.is_active}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          is_active: checked
                        })}
                      />
                      <Label htmlFor="is-active">Active</Label>
                    </div>

                    <Button onClick={handleAddCurrency} className="w-full">
                      Add Currency
                    </Button>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Default Currency */}
        {defaultCurrency && (
          <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-primary" />
                  <span className="font-medium">Default Currency</span>
                  <Badge variant="default">Active</Badge>
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {defaultCurrency.currency_code} - {defaultCurrency.currency_name} ({defaultCurrency.currency_symbol})
                </div>
                <div className="text-xs text-muted-foreground">
                  Exchange Rate: {defaultCurrency.exchange_rate}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Currencies */}
        <div>
          <h4 className="font-medium mb-3">Active Currencies</h4>
          <div className="space-y-2">
            {activeCurrencies.map((currency) => (
              <div key={currency.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {currency.currency_code} - {currency.currency_name}
                    </span>
                    <span className="text-muted-foreground">
                      ({currency.currency_symbol})
                    </span>
                    {currency.is_default && (
                      <Badge variant="secondary" className="text-xs">Default</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Exchange Rate: {currency.exchange_rate}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {editingCurrency === currency.id ? (
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.0001"
                        value={editRate}
                        onChange={(e) => setEditRate(e.target.value)}
                        className="w-24"
                        placeholder="Rate"
                      />
                      <Button 
                        size="sm" 
                        onClick={() => handleUpdateExchangeRate(currency.id)}
                      >
                        Save
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setEditingCurrency(null);
                          setEditRate('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingCurrency(currency.id);
                          setEditRate(currency.exchange_rate.toString());
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      {!currency.is_default && (
                        <Button
                          size="sm"
                          onClick={() => updateDefaultCurrency(currency.id)}
                        >
                          Set Default
                        </Button>
                      )}
                      <Switch
                        checked={currency.is_active}
                        onCheckedChange={(checked) => 
                          toggleCurrencyStatus(currency.id, checked)
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inactive Currencies */}
        {inactiveCurrencies.length > 0 && (
          <div>
            <h4 className="font-medium mb-3">Inactive Currencies</h4>
            <div className="space-y-2">
              {inactiveCurrencies.map((currency) => (
                <div key={currency.id} className="flex items-center justify-between p-3 border rounded-lg opacity-60">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {currency.currency_code} - {currency.currency_name}
                      </span>
                      <span className="text-muted-foreground">
                        ({currency.currency_symbol})
                      </span>
                      <Badge variant="secondary">Inactive</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Exchange Rate: {currency.exchange_rate}
                    </div>
                  </div>

                  <Switch
                    checked={currency.is_active}
                    onCheckedChange={(checked) => 
                      toggleCurrencyStatus(currency.id, checked)
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {currencies.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No currencies configured</p>
            <p className="text-sm">Add your first currency to get started</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};