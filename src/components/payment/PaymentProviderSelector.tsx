import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Smartphone, Banknote } from 'lucide-react';
import { PaymentProvider, usePayments } from '@/hooks/usePayments';

interface PaymentProviderSelectorProps {
  currency: string;
  onProviderSelect: (provider: PaymentProvider) => void;
  selectedProvider?: PaymentProvider;
}

const paymentProviderInfo = {
  stripe: {
    name: 'Stripe',
    description: 'Credit/Debit cards, International payments',
    icon: CreditCard,
    currencies: ['USD', 'EUR', 'GBP'],
    regions: ['Global'],
  },
  paystack: {
    name: 'Paystack',
    description: 'Cards, Bank transfers, Mobile money',
    icon: Banknote,
    currencies: ['NGN', 'USD', 'GHS'],
    regions: ['Nigeria', 'Ghana', 'Africa'],
  },
  mpesa: {
    name: 'M-Pesa',
    description: 'Mobile money payments',
    icon: Smartphone,
    currencies: ['KES'],
    regions: ['Kenya'],
  },
};

export const PaymentProviderSelector = ({ 
  currency, 
  onProviderSelect, 
  selectedProvider 
}: PaymentProviderSelectorProps) => {
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);
  const { getAvailablePaymentProviders, detectPreferredPaymentProvider } = usePayments();

  useEffect(() => {
    const fetchProviders = async () => {
      const providers = await getAvailablePaymentProviders();
      setAvailableProviders(providers);

      // Auto-select preferred provider if none selected
      if (!selectedProvider && providers.length > 0) {
        const preferred = detectPreferredPaymentProvider(currency);
        const isPreferredAvailable = providers.some(p => p.provider === preferred);
        if (isPreferredAvailable) {
          onProviderSelect(preferred);
        } else {
          // Select first available provider
          onProviderSelect(providers[0].provider);
        }
      }
    };

    fetchProviders();
  }, [currency, selectedProvider, onProviderSelect, getAvailablePaymentProviders, detectPreferredPaymentProvider]);

  const getFilteredProviders = () => {
    return availableProviders.filter(provider => 
      provider.supported_currencies.includes(currency)
    );
  };

  const filteredProviders = getFilteredProviders();

  if (filteredProviders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>
            No payment providers available for {currency}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Choose Payment Method</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {filteredProviders.map((provider) => {
          const info = paymentProviderInfo[provider.provider as PaymentProvider];
          const Icon = info.icon;
          const isSelected = selectedProvider === provider.provider;

          return (
            <Card 
              key={provider.provider} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => onProviderSelect(provider.provider)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon className="h-6 w-6" />
                    <CardTitle className="text-base">{info.name}</CardTitle>
                  </div>
                  {isSelected && (
                    <Badge variant="default">Selected</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <CardDescription className="text-sm">
                  {info.description}
                </CardDescription>
                <div className="mt-3 flex flex-wrap gap-1">
                  {info.currencies.filter(curr => provider.supported_currencies.includes(curr)).map((curr) => (
                    <Badge key={curr} variant="outline" className="text-xs">
                      {curr}
                    </Badge>
                  ))}
                </div>
                {provider.configuration?.fees && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    Fees: {provider.configuration.fees.percentage}%
                    {provider.configuration.fees.fixed > 0 && 
                      ` + ${currency} ${provider.configuration.fees.fixed}`
                    }
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};