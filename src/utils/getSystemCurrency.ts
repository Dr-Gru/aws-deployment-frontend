// utils/getSystemCurrency.ts
import { supabase } from "@/integrations/supabase/client";

export async function getSystemCurrency(): Promise<string> {
  // Check for default_currency first, then fallback to global_currency
  const { data: defaultCurrency, error: defaultError } = await supabase
    .from("cms_settings")
    .select("setting_value")
    .eq("setting_key", "default_currency")
    .eq("is_active", true)
    .single();

  if (!defaultError && defaultCurrency) {
    return defaultCurrency.setting_value;
  }

  // Fallback to global_currency if default_currency doesn't exist
  const { data: globalCurrency, error: globalError } = await supabase
    .from("cms_settings")
    .select("setting_value")
    .eq("setting_key", "global_currency")
    .eq("is_active", true)
    .single();

  if (!globalError && globalCurrency) {
    return globalCurrency.setting_value;
  }

  console.error("Failed to fetch system currency, defaulting to NGN", { defaultError, globalError });
  return "NGN"; // fallback to NGN instead of USD
}