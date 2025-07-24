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
  customerPhone?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, amount, currency, customerEmail }: PaymentRequest = await req.json();

    // Validate required fields
    if (!orderId || !amount || !currency || !customerEmail) {
      throw new Error("Missing required fields: orderId, amount, currency, customerEmail");
    }

    // Initialize Supabase client with service role for secure operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Check if Paystack is configured and active
    const { data: providerSettings } = await supabaseClient
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', 'paystack')
      .eq('is_active', true)
      .single();

    if (!providerSettings) {
      throw new Error("Paystack payment provider is not configured or active");
    }

    // Check if currency is supported
    if (!providerSettings.supported_currencies.includes(currency)) {
      throw new Error(`Currency ${currency} is not supported by Paystack`);
    }

    const paystackKey = Deno.env.get("PAYSTACK_SECRET_KEY");
    if (!paystackKey) {
      throw new Error("Paystack secret key not configured");
    }

    // Get order details
    const { data: order } = await supabaseClient
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          products (name, description)
        )
      `)
      .eq('id', orderId)
      .single();

    if (!order) {
      throw new Error("Order not found");
    }

    // Convert amount to kobo (for NGN) or pesewas (for GHS) or cents (for USD)
    const amountInSubunit = Math.round(amount * 100);

    // Initialize Paystack transaction
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: customerEmail,
        amount: amountInSubunit,
        currency: currency,
        reference: `order_${orderId}_${Date.now()}`,
        callback_url: `${req.headers.get("origin")}/payment-success?order_id=${orderId}`,
        metadata: {
          orderId: orderId,
          custom_fields: [
            {
              display_name: "Order ID",
              variable_name: "order_id",
              value: orderId
            }
          ]
        }
      }),
    });

    const paystackData = await paystackResponse.json();

    if (!paystackData.status) {
      throw new Error(`Paystack error: ${paystackData.message}`);
    }

    // Create payment record
    await supabaseClient
      .from('payments')
      .insert({
        order_id: orderId,
        provider: 'paystack',
        provider_transaction_id: paystackData.data.reference,
        amount: amount,
        currency: currency,
        status: 'pending',
        provider_response: paystackData.data,
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        payment_url: paystackData.data.authorization_url,
        reference: paystackData.data.reference 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Paystack payment error:', error);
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