import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProcessPaymentRequest {
  orderId: string;
  paymentProvider: 'stripe' | 'paystack' | 'mpesa';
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

    console.log('💰 Payment request:', JSON.stringify(paymentRequest, null, 2));

    // Route to appropriate payment provider
    let paymentData;
    
    switch (paymentProvider) {
      case 'stripe':
        console.log('🔄 Processing Stripe payment...');
        const stripeResponse = await supabaseClient.functions.invoke('create-stripe-payment', {
          body: paymentRequest
        });
        
        console.log('Stripe response:', JSON.stringify(stripeResponse, null, 2));
        
        if (stripeResponse.error) {
          console.error('❌ Stripe error:', stripeResponse.error);
          throw new Error(stripeResponse.error.message || 'Stripe payment failed');
        }
        paymentData = stripeResponse.data;
        break;
        
      case 'paystack':
        console.log('🔄 Processing Paystack payment...');
        const paystackResponse = await supabaseClient.functions.invoke('create-paystack-payment', {
          body: paymentRequest
        });
        
        console.log('Paystack response:', JSON.stringify(paystackResponse, null, 2));
        
        if (paystackResponse.error) {
          console.error('❌ Paystack error:', paystackResponse.error);
          throw new Error(paystackResponse.error.message || 'Paystack payment failed');
        }
        paymentData = paystackResponse.data;
        break;
        
      case 'mpesa':
        if (!customerPhone) {
          const error = "Phone number is required for MPesa payments";
          console.error('❌ MPesa validation error:', error);
          throw new Error(error);
        }
        console.log('🔄 Processing MPesa payment...');
        const mpesaResponse = await supabaseClient.functions.invoke('create-mpesa-payment', {
          body: paymentRequest
        });
        
        console.log('MPesa response:', JSON.stringify(mpesaResponse, null, 2));
        
        if (mpesaResponse.error) {
          console.error('❌ MPesa error:', mpesaResponse.error);
          throw new Error(mpesaResponse.error.message || 'MPesa payment failed');
        }
        paymentData = mpesaResponse.data;
        break;
        
      default:
        const error = `Unsupported payment provider: ${paymentProvider}`;
        console.error('❌ Unsupported provider:', error);
        throw new Error(error);
    }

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