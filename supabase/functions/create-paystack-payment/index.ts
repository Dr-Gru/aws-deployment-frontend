
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// Utility function to get system currency
async function getSystemCurrency(supabase: any): Promise<string> {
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

// Validate required environment variables
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !PAYSTACK_SECRET_KEY) {
  console.error("❌ Missing required environment variables", {
    SUPABASE_URL: !!SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: !!SUPABASE_SERVICE_ROLE_KEY,
    PAYSTACK_SECRET_KEY: !!PAYSTACK_SECRET_KEY,
  });
  throw new Error("Missing environment variables. Check Supabase function config.");
}

interface PaymentRequest {
  orderId: string;
  amount?: number;
  currency: string;
  customerEmail: string;
  customerPhone?: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Simple debug - return immediately to test
  console.log('DEBUG: Function called successfully');
  
  return new Response(
    JSON.stringify({
      status: "debug",
      message: "Function is working, but returning early for debugging",
      timestamp: new Date().toISOString()
    }),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    }
  );

  try {
    console.log('📥 Processing POST request');
    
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
          message: "Invalid JSON in request body",
          details: parseError instanceof Error ? parseError.message : "Unknown parsing error"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Get system currency if not provided in request
    const currency = paymentRequest.currency || await getSystemCurrency(supabase);
    console.log('🏦 Request currency:', paymentRequest.currency);
    console.log('🏦 System currency:', await getSystemCurrency(supabase));
    console.log('🏦 Final currency:', currency);

    // Validate required fields
    if (!paymentRequest.orderId || !paymentRequest.customerEmail) {
      console.error('❌ Missing required fields:', { orderId: paymentRequest.orderId, customerEmail: paymentRequest.customerEmail });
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

    // Check if Paystack is configured and active
    const { data: paystackProvider, error: providerError } = await supabase
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', 'paystack')
      .eq('is_active', true)
      .single();

    if (providerError || !paystackProvider) {
      console.error('❌ Paystack provider error:', providerError);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Paystack provider not configured or not active",
          details: providerError
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }

    // Check if the currency is supported by Paystack
    const supportedCurrencies = paystackProvider.supported_currencies || ['NGN', 'USD', 'GHS', 'ZAR', 'KES'];
    let finalCurrency = currency.toUpperCase();
    
    if (!supportedCurrencies.includes(finalCurrency)) {
      console.log(`⚠️ Currency ${finalCurrency} not supported. Supported currencies:`, supportedCurrencies);
      
      // Fallback logic: try to use the first supported currency
      if (supportedCurrencies.includes('NGN')) {
        finalCurrency = 'NGN';
        console.log('🔄 Falling back to NGN currency');
      } else if (supportedCurrencies.includes('USD')) {
        finalCurrency = 'USD';
        console.log('🔄 Falling back to USD currency');
      } else if (supportedCurrencies.length > 0) {
        finalCurrency = supportedCurrencies[0];
        console.log(`🔄 Falling back to first supported currency: ${finalCurrency}`);
      } else {
        return new Response(
          JSON.stringify({
            status: "error",
            message: `Currency ${currency} not supported by Paystack merchant account`,
            details: {
              requested_currency: currency,
              supported_currencies: supportedCurrencies,
              fallback_failed: "No supported currencies available"
            }
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          }
        );
      }
    }

    // Fetch order details from database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', paymentRequest.orderId)
      .single();

    if (orderError || !order) {
      console.error('❌ Order fetch error:', orderError);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Order not found",
          details: orderError
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      );
    }

    // Use order amount or provided amount, convert to kobo (Paystack's smallest unit)
    const amountInKobo = (paymentRequest.amount || order.total_amount) * 100;

    console.log('💰 Creating Paystack transaction with amount:', amountInKobo);

    // Get vendor subaccount codes for split payment (if any)
    const { data: orderItems, error: itemsError } = await supabase
      .from('order_items')
      .select(`
        *,
        products:product_id(
          retailer_id,
          profiles:retailer_id(payment_account_details)
        )
      `)
      .eq('order_id', paymentRequest.orderId);

    let subaccounts = [];
    if (orderItems && !itemsError) {
      // Extract subaccount codes for split payments
      subaccounts = orderItems
        .map(item => {
          const retailerProfile = item.products?.profiles;
          const subaccountCode = retailerProfile?.payment_account_details?.subaccount_code;
          if (subaccountCode) {
            return {
              subaccount: subaccountCode,
              share: Math.round(item.total_price * 100) // Convert to kobo
            };
          }
          return null;
        })
        .filter(Boolean);
    }

    // Initialize Paystack transaction
    const paystackPayload = {
      email: paymentRequest.customerEmail,
      amount: amountInKobo,
      currency: finalCurrency,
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
      },
      ...(subaccounts.length > 0 && { subaccount: subaccounts[0]?.subaccount }) // Use first subaccount for now
    };

    console.log('🔄 Calling Paystack API with payload:', JSON.stringify(paystackPayload, null, 2));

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
          details: {
            paystack_error: paystackData.message || "Unknown Paystack error",
            paystack_response: paystackData
          }
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Create payment record in database
    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        order_id: paymentRequest.orderId,
        provider: 'paystack',
        amount: paymentRequest.amount || order.total_amount,
        currency: finalCurrency,
        provider_transaction_id: paystackData.data.reference,
        provider_response: paystackData,
        status: 'pending'
      });

    if (paymentError) {
      console.error('⚠️ Error creating payment record:', paymentError);
      // Don't fail the request, just log the error as payment can still proceed
    }

    console.log('✅ Payment initialized successfully');

    return new Response(
      JSON.stringify({
        status: "success",
        message: "Payment initialized successfully",
        data: {
          payment_url: paystackData.data.authorization_url,
          reference: paystackData.data.reference,
          access_code: paystackData.data.access_code
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('❌ Unexpected payment error:', error);
    console.error('❌ Error details:', {
      message: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    });
    
    return new Response(
      JSON.stringify({
        status: "error",
        message: "Unexpected server error during payment processing",
        details: {
          error_message: error instanceof Error ? error.message : "Unknown error",
          error_name: error instanceof Error ? error.name : undefined,
          timestamp: new Date().toISOString()
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
