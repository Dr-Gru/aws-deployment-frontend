import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VerificationRequest {
  reference: string;
  orderId?: string;
}

serve(async (req) => {
  console.log('🔍 Payment verification started, method:', req.method);
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const verificationRequest: VerificationRequest = await req.json();

    const verifyResponse = await fetch(`https://stg.urembohub.com/paystack-proxy.php?path=transaction/verify/${verificationRequest.reference}`);
    const verifyData = await verifyResponse.json();

    if (!verifyResponse.ok || !verifyData.status) {
      return new Response(JSON.stringify({ error: "Payment verification failed" }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400
      });
    }

    const isSuccessful = verifyData.data.status === 'success';

    await supabase.from('payments').update({
      status: isSuccessful ? 'completed' : 'failed',
      provider_response: verifyData,
    }).eq('provider_transaction_id', verificationRequest.reference);

    if (isSuccessful && verificationRequest.orderId) {
      await supabase.from('orders').update({
        status: 'paid'
      }).eq('id', verificationRequest.orderId);
    }

    return new Response(JSON.stringify({
      success: true,
      verified: isSuccessful,
      payment_data: verifyData.data
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (error) {
    return new Response(JSON.stringify({ error: "Server error" }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500
    });
  }
});