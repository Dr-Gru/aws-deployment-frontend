// hooks/useCurrency.tsx
import { createContext, useContext, useEffect, useState } from "react";
import { getSystemCurrency } from "@/utils/getSystemCurrency";
import { getCurrencySymbol } from "@/utils/getCurrencySymbol";

type CurrencyContextType = {
  code: string;
  symbol: string;
};

const CurrencyContext = createContext<CurrencyContextType>({
  code: "USD",
  symbol: "$",
});

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [currency, setCurrency] = useState<CurrencyContextType>({
    code: "USD",
    symbol: "$",
  });

  useEffect(() => {
    async function loadCurrency() {
      const code = await getSystemCurrency();
      const symbol = getCurrencySymbol(code);
      setCurrency({ code, symbol });
    }
    loadCurrency();
  }, []);

  return (
    <CurrencyContext.Provider value={currency}>
      {children}
    </CurrencyContext.Provider>
  );
};

export function useCurrency() {
  return useContext(CurrencyContext);
}