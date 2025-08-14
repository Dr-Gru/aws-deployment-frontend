import { useCMSSettings } from '@/hooks/useCMSSettings';

export const useGlobalCurrency = () => {
  const { getSetting } = useCMSSettings();
  
  const currency = getSetting('default_currency') || getSetting('global_currency') || 'USD';
  
  const formatPrice = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getCurrencySymbol = (): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).formatToParts(0).find(part => part.type === 'currency')?.value || '$';
  };

  return {
    currency,
    formatPrice,
    getCurrencySymbol,
  };
};