// utils/getSystemCurrency.ts
import { supabase } from "@/integrations/supabase/client";

export async function getSystemCurrency(): Promise<string> {
  // Get currency from theme settings only
  const { data, error } = await supabase
    .from("cms_settings")
    .select("setting_value")
    .eq("setting_key", "default_currency")
    .eq("is_active", true)
    .single();

  if (!error && data) {
    return data.setting_value;
  }

  console.error("Failed to fetch system currency, defaulting to NGN", error);
  return "NGN"; // fallback to NGN
}