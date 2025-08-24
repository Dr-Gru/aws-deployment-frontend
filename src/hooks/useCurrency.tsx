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
  code: "USD",
  symbol: "$",
  refreshCurrency: async () => {},
});

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [currency, setCurrency] = useState<{code: string; symbol: string}>({
    code: "USD",
    symbol: "$",
  });

  const loadCurrency = async () => {
    try {
      const code = await getSystemCurrency();
      const symbol = getCurrencySymbol(code);
      console.log('🏦 Currency loaded:', { code, symbol });
      setCurrency({ code, symbol });
    } catch (error) {
      console.error('Failed to load currency:', error);
      setCurrency({ code: "NGN", symbol: "₦" });
    }
  };

  useEffect(() => {
    loadCurrency();

    // Listen for real-time updates to currency settings
    const channel = supabase
      .channel('currency-settings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cms_settings',
          filter: 'setting_key=eq.default_currency'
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