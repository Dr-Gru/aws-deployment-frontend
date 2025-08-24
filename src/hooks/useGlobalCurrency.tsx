import { useMemo } from 'react';
import { useCurrency } from './useCurrency';
import { useCurrencies } from '@/hooks/useCurrencies';

export interface CurrencyConfig {
  currency: string;
  currencySymbol: string;
  formatPrice: (amount: number, currency?: string) => string;
  getCurrencySymbol: (currency?: string) => string;
  getSupportedCurrencies: () => string[];
  isValidCurrency: (currency: string) => boolean;
}

export const useGlobalCurrency = (): CurrencyConfig => {
  const { code: defaultCurrency, symbol: defaultSymbol } = useCurrency();
  const { currencies, getCurrencyByCode } = useCurrencies();
  
  const currentCurrency = getCurrencyByCode(defaultCurrency);
  
  const supportedCurrencies = useMemo(() => {
    return currencies.map(c => c.code);
  }, [currencies]);

  const formatPrice = (amount: number, currency?: string): string => {
    const currCode = currency || defaultCurrency;
    const currencyData = getCurrencyByCode(currCode);
    
    if (!currencyData) {
      return `${currCode} ${amount.toFixed(2)}`;
    }
    
    return `${currencyData.symbol}${amount.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  const getCurrencySymbol = (currency?: string): string => {
    const currCode = currency || defaultCurrency;
    const currencyData = getCurrencyByCode(currCode);
    return currencyData?.symbol || currCode;
  };

  const getSupportedCurrencies = (): string[] => {
    return supportedCurrencies;
  };

  const isValidCurrency = (currency: string): boolean => {
    return supportedCurrencies.includes(currency);
  };

  return {
    currency: defaultCurrency,
    currencySymbol: defaultSymbol,
    formatPrice,
    getCurrencySymbol,
    getSupportedCurrencies,
    isValidCurrency,
  };
};