import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface AdminCurrencySetting {
  id: string;
  currency_code: string;
  currency_name: string;
  currency_symbol: string;
  is_default: boolean;
  is_active: boolean;
  exchange_rate: number;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export const useAdminCurrency = () => {
  const { toast } = useToast();
  const [currencies, setCurrencies] = useState<AdminCurrencySetting[]>([]);
  const [defaultCurrency, setDefaultCurrency] = useState<AdminCurrencySetting | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('admin_currency_settings')
        .select('*')
        .eq('is_active', true)
        .order('is_default', { ascending: false });

      if (error) throw error;

      setCurrencies(data || []);
      
      // Set default currency
      const defaultCurr = data?.find(curr => curr.is_default);
      setDefaultCurrency(defaultCurr || data?.[0] || null);

    } catch (error) {
      console.error('Error fetching currencies:', error);
      toast({
        title: "Error fetching currencies",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateDefaultCurrency = async (currencyId: string) => {
    try {
      // First, unset all defaults
      await supabase
        .from('admin_currency_settings')
        .update({ is_default: false })
        .eq('is_default', true);

      // Set new default
      const { error } = await supabase
        .from('admin_currency_settings')
        .update({ 
          is_default: true,
          updated_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', currencyId);

      if (error) throw error;

      await fetchCurrencies();
      
      toast({
        title: "Default currency updated",
        description: "The default currency has been updated successfully.",
      });

    } catch (error) {
      console.error('Error updating default currency:', error);
      toast({
        title: "Error updating currency",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  };

  const updateExchangeRate = async (currencyId: string, newRate: number) => {
    try {
      const { error } = await supabase
        .from('admin_currency_settings')
        .update({ 
          exchange_rate: newRate,
          updated_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', currencyId);

      if (error) throw error;

      await fetchCurrencies();
      
      toast({
        title: "Exchange rate updated",
        description: "The exchange rate has been updated successfully.",
      });

    } catch (error) {
      console.error('Error updating exchange rate:', error);
      toast({
        title: "Error updating exchange rate",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  };

  const addCurrency = async (currency: Omit<AdminCurrencySetting, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { error } = await supabase
        .from('admin_currency_settings')
        .insert({
          ...currency,
          updated_by: (await supabase.auth.getUser()).data.user?.id
        });

      if (error) throw error;

      await fetchCurrencies();
      
      toast({
        title: "Currency added",
        description: "The new currency has been added successfully.",
      });

    } catch (error) {
      console.error('Error adding currency:', error);
      toast({
        title: "Error adding currency",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  };

  const toggleCurrencyStatus = async (currencyId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('admin_currency_settings')
        .update({ 
          is_active: isActive,
          updated_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', currencyId);

      if (error) throw error;

      await fetchCurrencies();
      
      toast({
        title: `Currency ${isActive ? 'activated' : 'deactivated'}`,
        description: `The currency has been ${isActive ? 'activated' : 'deactivated'} successfully.`,
      });

    } catch (error) {
      console.error('Error toggling currency status:', error);
      toast({
        title: "Error updating currency",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  };

  return {
    currencies,
    defaultCurrency,
    loading,
    fetchCurrencies,
    updateDefaultCurrency,
    updateExchangeRate,
    addCurrency,
    toggleCurrencyStatus
  };
};