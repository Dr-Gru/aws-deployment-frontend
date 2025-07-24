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
    const { orderId, paymentProvider, customerEmail, customerPhone }: ProcessPaymentRequest = await req.json();

    // Validate required fields
    if (!orderId || !paymentProvider || !customerEmail) {
      throw new Error("Missing required fields: orderId, paymentProvider, customerEmail");
    }

    // Initialize Supabase client with service role for secure operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get order details
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      throw new Error("Order not found");
    }

    // Check if payment provider is supported and active
    const { data: providerSettings } = await supabaseClient
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', paymentProvider)
      .eq('is_active', true)
      .single();

    if (!providerSettings) {
      throw new Error(`${paymentProvider} payment provider is not configured or active`);
    }

    // Check if currency is supported by the provider
    if (!providerSettings.supported_currencies.includes(order.currency)) {
      throw new Error(`Currency ${order.currency} is not supported by ${paymentProvider}`);
    }

    // Prepare payment request
    const paymentRequest = {
      orderId: order.id,
      amount: order.total_amount,
      currency: order.currency,
      customerEmail: customerEmail,
      customerPhone: customerPhone,
    };

    // Route to appropriate payment provider
    let paymentResponse;
    
    switch (paymentProvider) {
      case 'stripe':
        paymentResponse = await fetch(`${req.headers.get("origin")}/functions/v1/create-stripe-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': req.headers.get('Authorization') || '',
          },
          body: JSON.stringify(paymentRequest),
        });
        break;
        
      case 'paystack':
        paymentResponse = await fetch(`${req.headers.get("origin")}/functions/v1/create-paystack-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': req.headers.get('Authorization') || '',
          },
          body: JSON.stringify(paymentRequest),
        });
        break;
        
      case 'mpesa':
        if (!customerPhone) {
          throw new Error("Phone number is required for MPesa payments");
        }
        paymentResponse = await fetch(`${req.headers.get("origin")}/functions/v1/create-mpesa-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': req.headers.get('Authorization') || '',
          },
          body: JSON.stringify(paymentRequest),
        });
        break;
        
      default:
        throw new Error(`Unsupported payment provider: ${paymentProvider}`);
    }

    if (!paymentResponse.ok) {
      const errorData = await paymentResponse.json();
      throw new Error(errorData.error || 'Payment processing failed');
    }

    const paymentData = await paymentResponse.json();

    // Update order status to processing
    await supabaseClient
      .from('orders')
      .update({ 
        status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId);

    return new Response(
      JSON.stringify({ 
        success: true,
        payment_provider: paymentProvider,
        ...paymentData
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Payment processing error:', error);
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