// utils/getSystemCurrency.ts
import { supabase } from "@/integrations/supabase/client";

export async function getSystemCurrency(): Promise<string> {
  // Always return NGN for payment processing - locked currency
  console.log("🔒 Currency locked to NGN for payment processing");
  return "NGN";
}