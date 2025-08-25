// utils/getSystemCurrency.ts
import { supabase } from "@/integrations/supabase/client";

export async function getSystemCurrency(): Promise<string> {
  // Temporarily use USD until NGN is enabled on Paystack account
  console.log("🔒 Currency temporarily set to USD for payment processing");
  return "USD";
}