// utils/getSystemCurrency.ts
import { supabase } from "@/integrations/supabase/client";

export async function getSystemCurrency(): Promise<string> {
  const { data, error } = await supabase
    .from("cms_settings")
    .select("setting_value")
    .eq("setting_key", "default_currency")
    .eq("is_active", true)
    .single();

  if (error || !data) {
    console.error("Failed to fetch system currency, defaulting to USD", error);
    return "USD"; // fallback
  }

  return data.setting_value;
}