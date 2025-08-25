import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { logPublicIP } from "../_shared/logPublicIP.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaymentRequest {
  orderId: string;
  amount?: number;
  currency: string;
  customerEmail: string;
  customerPhone?: string;
}

serve(async (req) => {
  console.log('🚀 Paystack function started, method:', req.method);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('✅ CORS preflight handled');
    return new Response(null, { 
      headers: corsHeaders,
      status: 200 
    });
  }

  try {
    console.log('📥 Processing POST request');
    
    // Log the public IP for Paystack whitelisting
    await logPublicIP();
    
    // Check environment variables - use Supabase built-in variables
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    console.log('🔍 Environment check:', {
      SUPABASE_URL: !!SUPABASE_URL,
      SUPABASE_ANON_KEY: !!SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: !!SUPABASE_SERVICE_ROLE_KEY
    });

    // Use service role key or anon key as fallback
    const supabaseKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    
    if (!SUPABASE_URL || !supabaseKey) {
      console.error("❌ Missing critical environment variables", {
        url: !!SUPABASE_URL,
        key: !!supabaseKey
      });
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Server configuration error - missing environment variables"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }

    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, supabaseKey, {
      auth: { persistSession: false }
    });

    // Parse request body
    let paymentRequest: PaymentRequest;
    try {
      const rawBody = await req.text();
      console.log('📝 Raw request body:', rawBody);
      paymentRequest = JSON.parse(rawBody);
      console.log('💳 Parsed payment request:', JSON.stringify(paymentRequest, null, 2));
    } catch (parseError) {
      console.error('❌ JSON parsing error:', parseError);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Invalid JSON in request body"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Validate required fields
    if (!paymentRequest.orderId || !paymentRequest.customerEmail) {
      console.error('❌ Missing required fields');
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Missing required fields: orderId, customerEmail"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Get order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', paymentRequest.orderId)
      .single();

    if (orderError || !order) {
      console.error('❌ Order not found:', orderError);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Order not found"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      );
    }

    // Use currency from request, with conversion logic
    const currency = paymentRequest.currency || 'USD';
    const baseAmount = paymentRequest.amount || order.total_amount;
    
    // Convert to kobo only if currency is NGN, otherwise use base amount
    const finalAmount = currency === 'NGN' ? Math.round(baseAmount * 100) : baseAmount;
    
    console.log('💰 Payment details:', {
      requestedCurrency: paymentRequest.currency,
      finalCurrency: currency,
      baseAmount: baseAmount,
      finalAmount: finalAmount,
      isNGN: currency === 'NGN'
    });

    console.log('💰 Creating Paystack transaction:', {
      amount: finalAmount,
      currency: currency,
      email: paymentRequest.customerEmail
    });

    // Get PAYSTACK_SECRET_KEY from environment
    const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");
    
    if (!PAYSTACK_SECRET_KEY) {
      console.error("❌ Missing PAYSTACK_SECRET_KEY");
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Payment service configuration error"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }

    // Initialize Paystack transaction
    const paystackPayload = {
      email: paymentRequest.customerEmail,
      amount: finalAmount,
      currency: currency,
      reference: `order_${paymentRequest.orderId}_${Date.now()}`,
      callback_url: `${req.headers.get('origin')}/payment-success`,
      metadata: {
        order_id: paymentRequest.orderId,
        custom_fields: [
          {
            display_name: "Order ID",
            variable_name: "order_id",
            value: paymentRequest.orderId
          }
        ]
      }
    };

    console.log('🔄 Calling Paystack API with payload:', JSON.stringify(paystackPayload, null, 2));

    // Route through proxy function to handle IP restrictions
    const proxyPayload = {
      endpoint: 'transaction/initialize',
      method: 'POST',
      body: paystackPayload
    };

    console.log('📡 Calling proxy function with payload:', JSON.stringify(proxyPayload, null, 2));
    
    const paystackResponse = await supabase.functions.invoke('paystack-proxy', {
      body: proxyPayload
    });

    if (paystackResponse.error) {
      console.error("❌ Proxy function error:", paystackResponse.error);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Failed to reach Paystack API through proxy",
          details: paystackResponse.error
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }

    const paystackData = paystackResponse.data;
    console.log('📋 Paystack response:', JSON.stringify(paystackData, null, 2));

    if (!paystackData.status) {
      console.error('❌ Paystack API error:', paystackData);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Failed to initialize Paystack payment",
          details: paystackData.message || "Unknown Paystack error"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Create payment record
    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        order_id: paymentRequest.orderId,
        provider: 'paystack',
        amount: paymentRequest.amount || order.total_amount,
        currency: currency,
        provider_transaction_id: paystackData.data.reference,
        provider_response: paystackData,
        status: 'pending'
      });

    if (paymentError) {
      console.error('⚠️ Error creating payment record:', paymentError);
    }

    console.log('✅ Payment initialized successfully');

    return new Response(
      JSON.stringify({
        status: "success",
        message: "Payment initialized successfully",
        success: true,
        payment_url: paystackData.data.authorization_url,
        reference: paystackData.data.reference,
        access_code: paystackData.data.access_code
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('❌ Unexpected payment error:', error);
    
    return new Response(
      JSON.stringify({
        status: "error",
        message: "Unexpected server error",
        details: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});