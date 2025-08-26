// utils/getSystemCurrency.ts
import { supabase } from "@/integrations/supabase/client";

export async function getSystemCurrency(): Promise<string> {
  // Use KES as default system currency
  console.log("🔒 Currency set to KES for payment processing");
  return "KES";
}