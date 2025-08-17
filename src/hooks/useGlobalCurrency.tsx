import { useMemo } from 'react';
import { useCMSSettings } from '@/hooks/useCMSSettings';

export interface CurrencyConfig {
  currency: string;
  formatPrice: (amount: number, currency?: string) => string;
  getCurrencySymbol: (currency?: string) => string;
  getSupportedCurrencies: () => string[];
  isValidCurrency: (currency: string) => boolean;
}

export const useGlobalCurrency = (): CurrencyConfig => {
  const { getSetting } = useCMSSettings();
  
  const defaultCurrency = getSetting('default_currency') || 'USD';
  const supportedCurrenciesStr = getSetting('supported_currencies') || '["USD","EUR","GBP","KES","NGN"]';
  
  const supportedCurrencies = useMemo(() => {
    try {
      return JSON.parse(supportedCurrenciesStr);
    } catch {
      return ['USD','EUR','GBP','KES','NGN'];
    }
  }, [supportedCurrenciesStr]);

  const formatPrice = (amount: number, currency?: string): string => {
    const curr = currency || defaultCurrency;
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: curr,
        minimumFractionDigits: 2,
      }).format(amount);
    } catch {
      // Fallback for unsupported currencies
      return `${curr} ${amount.toFixed(2)}`;
    }
  };

  const getCurrencySymbol = (currency?: string): string => {
    const curr = currency || defaultCurrency;
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: curr,
      }).formatToParts(0).find(part => part.type === 'currency')?.value || curr;
    } catch {
      return curr;
    }
  };

  const getSupportedCurrencies = (): string[] => {
    return supportedCurrencies;
  };

  const isValidCurrency = (currency: string): boolean => {
    return supportedCurrencies.includes(currency);
  };

  return {
    currency: defaultCurrency,
    formatPrice,
    getCurrencySymbol,
    getSupportedCurrencies,
    isValidCurrency,
  };
};