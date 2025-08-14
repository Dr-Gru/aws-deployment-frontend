import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

interface PaymentRequest {
  orderId: string;
  amount?: number; // Allow optional amount for dummy payments
  currency: string;
  customerEmail: string;
  customerPhone?: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const paymentRequest: PaymentRequest = await req.json();
    console.log('Received payment request:', paymentRequest);

    // Validate required fields
    if (!paymentRequest.orderId || !paymentRequest.customerEmail) {
      throw new Error('Missing required fields: orderId, customerEmail');
    }

    // Initialize Supabase client with service role key for database operations
    const supabaseServiceClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Check if Paystack is configured and active
    const { data: paystackProvider, error: providerError } = await supabaseServiceClient
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', 'paystack')
      .eq('is_active', true)
      .single();

    if (providerError || !paystackProvider) {
      throw new Error('Paystack provider not configured or not active');
    }

    // Check if the currency is supported
    if (!paystackProvider.supported_currencies.includes(paymentRequest.currency.toUpperCase())) {
      throw new Error(`Currency ${paymentRequest.currency} not supported by Paystack`);
    }

    // Get Paystack secret key from environment
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!paystackSecretKey) {
      throw new Error('Paystack secret key not configured');
    }

    // Fetch order details from database
    const { data: order, error: orderError } = await supabaseServiceClient
      .from('orders')
      .select('*')
      .eq('id', paymentRequest.orderId)
      .single();

    if (orderError || !order) {
      throw new Error('Order not found');
    }

    // Use dummy amount for testing if not provided
    const amountInKobo = (paymentRequest.amount || 100) * 100; // Convert to kobo (Paystack's smallest unit)

    console.log('Creating Paystack transaction with amount:', amountInKobo);

    // Initialize Paystack transaction
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: paymentRequest.customerEmail,
        amount: amountInKobo,
        currency: paymentRequest.currency.toUpperCase(),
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
      }),
    });

    const paystackData = await paystackResponse.json();
    console.log('Paystack response:', paystackData);

    if (!paystackData.status) {
      throw new Error(`Paystack error: ${paystackData.message}`);
    }

    // Create payment record in database
    const { error: paymentError } = await supabaseServiceClient
      .from('payments')
      .insert({
        order_id: paymentRequest.orderId,
        provider: 'paystack',
        amount: paymentRequest.amount || 1.00, // Store as decimal
        currency: paymentRequest.currency,
        provider_transaction_id: paystackData.data.reference,
        provider_response: paystackData,
        status: 'pending'
      });

    if (paymentError) {
      console.error('Error creating payment record:', paymentError);
      // Don't fail the request, just log the error
    }

    return new Response(
      JSON.stringify({
        success: true,
        payment_url: paystackData.data.authorization_url,
        reference: paystackData.data.reference,
        message: 'Payment initialized successfully'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Payment creation error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});