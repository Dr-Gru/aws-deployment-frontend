import { useMemo } from 'react';
import { useCurrency } from './useCurrency';
import { useAdminCurrency } from './useAdminCurrency';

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
  const { currencies } = useAdminCurrency();
  
  const supportedCurrencies = useMemo(() => {
    return currencies
      .filter(curr => curr.is_active)
      .map(curr => curr.currency_code);
  }, [currencies]);

  const getCurrencyData = (currencyCode: string) => {
    return currencies.find(curr => curr.currency_code === currencyCode && curr.is_active);
  };

  const formatPrice = (amount: number, currency?: string): string => {
    const currCode = currency || defaultCurrency;
    const currencyData = getCurrencyData(currCode);
    
    if (!currencyData) {
      return `${currCode} ${amount.toFixed(2)}`;
    }
    
    return `${currencyData.currency_symbol}${amount.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  const getCurrencySymbol = (currency?: string): string => {
    const currCode = currency || defaultCurrency;
    const currencyData = getCurrencyData(currCode);
    return currencyData?.currency_symbol || currCode;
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