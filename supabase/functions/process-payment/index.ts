import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProcessPaymentRequest {
  orderId: string;
  paymentProvider: 'paystack';
  customerEmail: string;
  customerPhone?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🔄 Processing payment request...');
    
    const requestBody = await req.json();
    console.log('📥 Request body:', JSON.stringify(requestBody, null, 2));
    
    const { orderId, paymentProvider, customerEmail, customerPhone }: ProcessPaymentRequest = requestBody;

    // Validate required fields
    if (!orderId || !paymentProvider || !customerEmail) {
      const error = "Missing required fields: orderId, paymentProvider, customerEmail";
      console.error('❌ Validation error:', error);
      throw new Error(error);
    }

    console.log('✅ Request validation passed');

    // Initialize Supabase client with service role for secure operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    console.log('🔍 Fetching order:', orderId);

    // Get order details
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error('❌ Order fetch error:', orderError);
      throw new Error("Order not found");
    }

    console.log('📦 Order found:', JSON.stringify(order, null, 2));

    // Check if payment provider is supported and active
    console.log('🔍 Checking payment provider:', paymentProvider);
    
    const { data: providerSettings, error: providerError } = await supabaseClient
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', paymentProvider)
      .eq('is_active', true)
      .single();

    if (providerError) {
      console.error('❌ Provider settings fetch error:', providerError);
    }

    if (!providerSettings) {
      const error = `${paymentProvider} payment provider is not configured or active`;
      console.error('❌ Provider not found:', error);
      throw new Error(error);
    }

    console.log('⚙️ Provider settings:', JSON.stringify(providerSettings, null, 2));

    // Check if currency is supported by the provider
    if (!providerSettings.supported_currencies.includes(order.currency)) {
      const error = `Currency ${order.currency} is not supported by ${paymentProvider}`;
      console.error('❌ Currency not supported:', error);
      throw new Error(error);
    }

    console.log('✅ Currency validation passed');

    // Prepare payment request
    const paymentRequest = {
      orderId: order.id,
      amount: order.total_amount,
      currency: order.currency,
      customerEmail: customerEmail,
      customerPhone: customerPhone,
    };

    // 🔍 CURRENCY LOGGING: Payment request preparation
    console.log('💳 PAYMENT REQUEST - Currency tracking:', {
      orderId: order.id,
      orderCurrency: order.currency,
      orderAmount: order.total_amount,
      paymentCurrency: paymentRequest.currency,
      customerEmail: customerEmail,
      paymentProvider: paymentProvider,
      timestamp: new Date().toISOString()
    });

    console.log('💰 Payment request:', JSON.stringify(paymentRequest, null, 2));

    // Only support Paystack now
    if (paymentProvider !== 'paystack') {
      const error = `Payment provider "${paymentProvider}" is not supported. Only Paystack is available.`;
      console.error('❌ Unsupported provider:', error);
      throw new Error(error);
    }

    console.log('🔄 Processing Paystack payment...');
    
    // 🔍 CURRENCY LOGGING: Before calling Paystack
    console.log('🏦 PAYSTACK CALL - Currency details:', {
      orderId: order.id,
      paymentAmount: paymentRequest.amount,
      paymentCurrency: paymentRequest.currency,
      supportedCurrencies: providerSettings.supported_currencies,
      currencySupported: providerSettings.supported_currencies.includes(paymentRequest.currency),
      timestamp: new Date().toISOString()
    });
    
    const paystackResponse = await supabaseClient.functions.invoke('create-paystack-payment', {
      body: paymentRequest
    });
    
    // 🔍 CURRENCY LOGGING: Paystack response
    console.log('📊 PAYSTACK RESPONSE - Currency tracking:', {
      success: !paystackResponse.error,
      error: paystackResponse.error?.message,
      orderCurrency: order.currency,
      paymentCurrency: paymentRequest.currency,
      timestamp: new Date().toISOString()
    });
    
    console.log('Paystack response:', JSON.stringify(paystackResponse, null, 2));
    
    if (paystackResponse.error) {
      console.error('❌ Paystack error:', paystackResponse.error);
      throw new Error(paystackResponse.error.message || 'Paystack payment failed');
    }
    
    const paymentData = paystackResponse.data;

    // 🔍 CURRENCY LOGGING: Final payment data
    console.log('💰 PAYMENT DATA - Final currency check:', {
      paymentSuccess: true,
      orderCurrency: order.currency,
      paymentAmount: order.total_amount,
      paymentUrl: paymentData.payment_url,
      timestamp: new Date().toISOString()
    });

    console.log('✅ Payment processing successful:', JSON.stringify(paymentData, null, 2));

    // Update order status to processing
    console.log('🔄 Updating order status...');
    const { error: updateError } = await supabaseClient
      .from('orders')
      .update({ 
        status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId);

    if (updateError) {
      console.error('❌ Order update error:', updateError);
    } else {
      console.log('✅ Order status updated successfully');
    }

    const responseData = { 
      success: true,
      payment_provider: paymentProvider,
      ...paymentData
    };

    console.log('📤 Final response:', JSON.stringify(responseData, null, 2));

    return new Response(
      JSON.stringify(responseData),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error('💥 Payment processing error:', error);
    console.error('💥 Error stack:', error.stack);
    
    const errorResponse = { 
      success: false, 
      error: error.message,
      details: error.stack
    };
    
    console.log('📤 Error response:', JSON.stringify(errorResponse, null, 2));
    
    return new Response(
      JSON.stringify(errorResponse),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});