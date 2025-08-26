// hooks/useCurrency.tsx
import { createContext, useContext, useEffect, useState } from "react";
import { getSystemCurrency } from "@/utils/getSystemCurrency";
import { getCurrencySymbol } from "@/utils/getCurrencySymbol";
import { supabase } from "@/integrations/supabase/client";

type CurrencyContextType = {
  code: string;
  symbol: string;
  refreshCurrency: () => Promise<void>;
};

const CurrencyContext = createContext<CurrencyContextType>({
  code: "KES",
  symbol: "KSh",
  refreshCurrency: async () => {},
});

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [currency, setCurrency] = useState<{code: string; symbol: string}>({
    code: "KES",
    symbol: "KSh",
  });

  const loadCurrency = async () => {
    try {
      // Fetch default currency from admin settings
      const { data, error } = await supabase
        .from('admin_currency_settings')
        .select('*')
        .eq('is_default', true)
        .eq('is_active', true)
        .single();

      if (error) {
        // Fallback to first active currency if no default is set
        const { data: fallbackData } = await supabase
          .from('admin_currency_settings')
          .select('*')
          .eq('is_active', true)
          .limit(1)
          .single();

        if (fallbackData) {
          const newCurrency = {
            code: fallbackData.currency_code,
            symbol: fallbackData.currency_symbol
          };
          console.log('🏦 Currency loaded (fallback):', newCurrency);
          setCurrency(newCurrency);
        } else {
          throw new Error('No active currencies found');
        }
      } else if (data) {
        const newCurrency = {
          code: data.currency_code,
          symbol: data.currency_symbol
        };
        console.log('🏦 Currency loaded:', newCurrency);
        setCurrency(newCurrency);
      }
    } catch (error) {
      console.error('Failed to load currency:', error);
      setCurrency({ code: "KES", symbol: "KSh" });
    }
  };

  useEffect(() => {
    loadCurrency();

    // Listen for real-time updates to currency settings
    const channel = supabase
      .channel('admin-currency-settings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'admin_currency_settings'
        },
        (payload) => {
          console.log('🔄 Currency setting updated:', payload);
          // Force immediate reload
          setTimeout(loadCurrency, 100);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const contextValue = {
    ...currency,
    refreshCurrency: loadCurrency,
  };

  return (
    <CurrencyContext.Provider value={contextValue}>
      {children}
    </CurrencyContext.Provider>
  );
};

export function useCurrency() {
  return useContext(CurrencyContext);
}