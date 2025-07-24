import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentRequest {
  orderId: string;
  amount: number;
  currency: string;
  customerEmail: string;
  customerPhone: string; // Required for MPesa
}

// Generate timestamp for MPesa API
function generateTimestamp(): string {
  const now = new Date();
  return now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0') +
    now.getHours().toString().padStart(2, '0') +
    now.getMinutes().toString().padStart(2, '0') +
    now.getSeconds().toString().padStart(2, '0');
}

// Generate MPesa password
function generatePassword(shortCode: string, passkey: string, timestamp: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(shortCode + passkey + timestamp);
  return btoa(String.fromCharCode(...data));
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, amount, currency, customerEmail, customerPhone }: PaymentRequest = await req.json();

    // Validate required fields
    if (!orderId || !amount || !currency || !customerEmail || !customerPhone) {
      throw new Error("Missing required fields: orderId, amount, currency, customerEmail, customerPhone");
    }

    // Validate currency (MPesa only supports KES)
    if (currency !== 'KES') {
      throw new Error("MPesa only supports KES currency");
    }

    // Initialize Supabase client with service role for secure operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Check if MPesa is configured and active
    const { data: providerSettings } = await supabaseClient
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', 'mpesa')
      .eq('is_active', true)
      .single();

    if (!providerSettings) {
      throw new Error("MPesa payment provider is not configured or active");
    }

    // Get MPesa configuration from environment
    const mpesaConsumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
    const mpesaConsumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
    const mpesaPasskey = Deno.env.get("MPESA_PASSKEY");
    const mpesaShortCode = Deno.env.get("MPESA_SHORT_CODE");

    if (!mpesaConsumerKey || !mpesaConsumerSecret || !mpesaPasskey || !mpesaShortCode) {
      throw new Error("MPesa configuration incomplete");
    }

    // Get access token
    const auth = btoa(`${mpesaConsumerKey}:${mpesaConsumerSecret}`);
    const tokenResponse = await fetch('https://sandbox-api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${auth}`,
      },
    });

    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      throw new Error('Failed to get MPesa access token');
    }

    // Prepare STK Push request
    const timestamp = generateTimestamp();
    const password = generatePassword(mpesaShortCode, mpesaPasskey, timestamp);
    
    // Format phone number (remove leading + and ensure it starts with 254)
    let formattedPhone = customerPhone.replace(/[^0-9]/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('254')) {
      formattedPhone = '254' + formattedPhone;
    }

    const stkPushPayload = {
      BusinessShortCode: mpesaShortCode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount),
      PartyA: formattedPhone,
      PartyB: mpesaShortCode,
      PhoneNumber: formattedPhone,
      CallBackURL: `${req.headers.get("origin")}/api/mpesa-callback`,
      AccountReference: `ORDER${orderId}`,
      TransactionDesc: `Payment for order ${orderId}`,
    };

    // Initiate STK Push
    const stkResponse = await fetch('https://sandbox-api.safaricom.co.ke/mpesa/stkpush/v1/processrequest', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(stkPushPayload),
    });

    const stkData = await stkResponse.json();

    if (stkData.ResponseCode !== "0") {
      throw new Error(`MPesa error: ${stkData.ResponseDescription || 'Unknown error'}`);
    }

    // Create payment record
    await supabaseClient
      .from('payments')
      .insert({
        order_id: orderId,
        provider: 'mpesa',
        provider_transaction_id: stkData.CheckoutRequestID,
        amount: amount,
        currency: currency,
        status: 'pending',
        provider_response: stkData,
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "STK Push sent successfully. Please check your phone to complete payment.",
        checkout_request_id: stkData.CheckoutRequestID,
        merchant_request_id: stkData.MerchantRequestID
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error('MPesa payment error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});