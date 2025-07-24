import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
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

    // Check if Stripe is configured and active
    const { data: providerSettings } = await supabaseClient
      .from('payment_provider_settings')
      .select('*')
      .eq('provider', 'stripe')
      .eq('is_active', true)
      .single();

    if (!providerSettings) {
      throw new Error("Stripe payment provider is not configured or active");
    }

    // Check if currency is supported
    if (!providerSettings.supported_currencies.includes(currency)) {
      throw new Error(`Currency ${currency} is not supported by Stripe`);
    }

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, {
      apiVersion: "2023-10-16",
    });

    // Get order details to create line items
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

    // Create line items from order items
    const lineItems = order.order_items.map((item: any) => ({
      price_data: {
        currency: currency.toLowerCase(),
        product_data: {
          name: item.products.name,
          description: item.products.description || '',
        },
        unit_amount: Math.round(item.unit_price * 100), // Convert to cents
      },
      quantity: item.quantity,
    }));

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      customer_email: customerEmail,
      line_items: lineItems,
      mode: "payment",
      success_url: `${req.headers.get("origin")}/payment-success?order_id=${orderId}`,
      cancel_url: `${req.headers.get("origin")}/payment-cancelled?order_id=${orderId}`,
      metadata: {
        orderId: orderId,
      },
    });

    // Create payment record
    await supabaseClient
      .from('payments')
      .insert({
        order_id: orderId,
        provider: 'stripe',
        provider_transaction_id: session.id,
        amount: amount,
        currency: currency,
        status: 'pending',
        provider_response: {
          session_id: session.id,
          payment_intent: session.payment_intent,
        },
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        payment_url: session.url,
        session_id: session.id 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Stripe payment error:', error);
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