import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface Currency {
  id: number;
  code: string;
  name: string;
  symbol: string;
  created_at?: string;
  updated_at?: string;
}

export const useCurrencies = () => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCurrencies = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('currencies')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching currencies:', error);
        toast({
          title: "Error",
          description: "Failed to fetch currencies",
          variant: "destructive",
        });
        return;
      }

      setCurrencies(data || []);
    } catch (error) {
      console.error('Error fetching currencies:', error);
      toast({
        title: "Error",
        description: "Failed to fetch currencies",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const getCurrencyByCode = (code: string): Currency | undefined => {
    return currencies.find(currency => currency.code === code);
  };

  const formatCurrency = (amount: number, currencyCode: string): string => {
    const currency = getCurrencyByCode(currencyCode);
    if (!currency) return `${amount} ${currencyCode}`;
    
    return `${currency.symbol}${amount.toLocaleString()}`;
  };

  // Auto-fetch currencies on hook initialization
  useEffect(() => {
    fetchCurrencies();
  }, [fetchCurrencies]);

  return {
    currencies,
    loading,
    fetchCurrencies,
    getCurrencyByCode,
    formatCurrency,
  };
};