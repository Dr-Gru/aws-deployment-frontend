import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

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
    
    // Check environment variables - use Supabase built-in variables
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");

    // Debug: List all environment variables that start with certain prefixes
    console.log('🔍 All PAYSTACK env vars:', Object.keys(Deno.env.toObject()).filter(key => key.includes('PAYSTACK')));
    console.log('🔍 All SUPABASE env vars:', Object.keys(Deno.env.toObject()).filter(key => key.includes('SUPABASE')));

    console.log('🔍 Environment check (v3):', {
      SUPABASE_URL: !!SUPABASE_URL,
      SUPABASE_ANON_KEY: !!SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: !!SUPABASE_SERVICE_ROLE_KEY,
      PAYSTACK_SECRET_KEY: !!PAYSTACK_SECRET_KEY
    });

    // Use service role key or anon key as fallback
    const supabaseKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    
    if (!SUPABASE_URL || !supabaseKey || !PAYSTACK_SECRET_KEY) {
      console.error("❌ Missing critical environment variables", {
        url: !!SUPABASE_URL,
        key: !!supabaseKey,
        paystack: !!PAYSTACK_SECRET_KEY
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

    // Use USD currency and calculate amount in kobo (cents)
    const currency = 'USD';
    const amountInKobo = (paymentRequest.amount || order.total_amount) * 100;

    console.log('💰 Creating Paystack transaction:', {
      amount: amountInKobo,
      currency: currency,
      email: paymentRequest.customerEmail
    });

    // Fetch current server IP for diagnostic purposes
    let serverIP = "unknown";
    try {
      console.log('🌍 Fetching current server IP...');
      const ipResponse = await fetch("https://api.ipify.org?format=json");
      if (ipResponse.ok) {
        const ipData = await ipResponse.json();
        serverIP = ipData.ip;
        console.log(`🌍 Current server IP: ${serverIP}`);
      } else {
        console.warn('⚠️ Could not fetch server IP from ipify, trying backup...');
        const backupResponse = await fetch("https://ifconfig.me/ip");
        if (backupResponse.ok) {
          serverIP = (await backupResponse.text()).trim();
          console.log(`🌍 Current server IP (backup): ${serverIP}`);
        } else {
          console.warn('⚠️ Could not fetch server IP from backup service either');
        }
      }
    } catch (error) {
      console.warn('⚠️ Could not fetch server IP, proceeding anyway:', error.message);
    }

    // Initialize Paystack transaction
    const paystackPayload = {
      email: paymentRequest.customerEmail,
      amount: amountInKobo,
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
    console.log('📤 Sending request to Paystack from IP:', serverIP);

    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paystackPayload),
    });

    const paystackData = await paystackResponse.json();
    console.log('📋 Paystack response:', JSON.stringify(paystackData, null, 2));

    if (!paystackResponse.ok || !paystackData.status) {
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