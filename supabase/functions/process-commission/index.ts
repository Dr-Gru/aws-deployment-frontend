import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CommissionRequest {
  businessUserId: string;
  transactionType: 'service_booking' | 'product_purchase' | 'restock_order';
  transactionId: string;
  transactionAmount: number;
  metadata?: Record<string, any>;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    });

    const { businessUserId, transactionType, transactionId, transactionAmount, metadata = {} }: CommissionRequest = await req.json();

    console.log('Processing commission for:', { businessUserId, transactionType, transactionAmount });

    // Get business user profile and role
    const { data: userProfile, error: userError } = await supabaseAdmin
      .from('profiles')
      .select('role, email, full_name')
      .eq('id', businessUserId)
      .single();

    if (userError || !userProfile) {
      throw new Error(`User not found: ${userError?.message}`);
    }

    // Get commission rate for the user's role
    const { data: commissionSetting, error: commissionError } = await supabaseAdmin
      .from('commission_settings')
      .select('commission_rate')
      .eq('role', userProfile.role)
      .eq('is_active', true)
      .single();

    if (commissionError || !commissionSetting) {
      throw new Error(`Commission rate not found for role: ${userProfile.role}`);
    }

    const commissionRate = commissionSetting.commission_rate;
    const commissionAmount = Math.round((transactionAmount * (commissionRate / 100)) * 100) / 100;

    console.log('Commission calculation:', { rate: commissionRate, amount: commissionAmount });

    // Get user's default payment method
    const { data: paymentMethod, error: paymentError } = await supabaseAdmin
      .from('payment_methods')
      .select('stripe_payment_method_id, card_brand, card_last4')
      .eq('user_id', businessUserId)
      .eq('is_default', true)
      .eq('is_active', true)
      .single();

    if (paymentError || !paymentMethod) {
      throw new Error('No active payment method found. Business users must link a payment card.');
    }

    // Create commission transaction record
    const { data: commissionTransaction, error: transactionError } = await supabaseAdmin
      .from('commission_transactions')
      .insert({
        business_user_id: businessUserId,
        business_role: userProfile.role,
        transaction_type: transactionType,
        transaction_id: transactionId,
        transaction_amount: transactionAmount,
        commission_rate: commissionRate,
        commission_amount: commissionAmount,
        payment_method_id: paymentMethod.stripe_payment_method_id,
        payment_status: 'pending',
        metadata
      })
      .select()
      .single();

    if (transactionError) {
      throw new Error(`Failed to create commission transaction: ${transactionError.message}`);
    }

    // Process Stripe payment for commission
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(commissionAmount * 100), // Convert to cents
        currency: 'usd',
        payment_method: paymentMethod.stripe_payment_method_id,
        customer: await getOrCreateStripeCustomer(stripe, userProfile.email, businessUserId),
        confirm: true,
        description: `Commission for ${transactionType} - Transaction ID: ${transactionId}`,
        metadata: {
          commission_transaction_id: commissionTransaction.id,
          business_user_id: businessUserId,
          transaction_type: transactionType,
          transaction_id: transactionId
        },
        return_url: `${req.headers.get('origin')}/dashboard`
      });

      // Update commission transaction with Stripe payment intent
      await supabaseAdmin
        .from('commission_transactions')
        .update({
          stripe_payment_intent_id: paymentIntent.id,
          payment_status: paymentIntent.status === 'succeeded' ? 'completed' : 'pending',
          processed_at: paymentIntent.status === 'succeeded' ? new Date().toISOString() : null
        })
        .eq('id', commissionTransaction.id);

      console.log('Commission processed successfully:', {
        commissionTransactionId: commissionTransaction.id,
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status
      });

      return new Response(JSON.stringify({
        success: true,
        commissionTransaction: commissionTransaction.id,
        paymentIntent: paymentIntent.id,
        commissionAmount,
        status: paymentIntent.status
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });

    } catch (stripeError: any) {
      console.error('Stripe payment failed:', stripeError);
      
      // Update commission transaction with failure
      await supabaseAdmin
        .from('commission_transactions')
        .update({
          payment_status: 'failed',
          metadata: { ...metadata, error: stripeError.message }
        })
        .eq('id', commissionTransaction.id);

      throw new Error(`Commission payment failed: ${stripeError.message}`);
    }

  } catch (error: any) {
    console.error('Commission processing error:', error);
    
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

async function getOrCreateStripeCustomer(stripe: Stripe, email: string, userId: string): Promise<string> {
  const customers = await stripe.customers.list({ email, limit: 1 });
  
  if (customers.data.length > 0) {
    return customers.data[0].id;
  }
  
  const customer = await stripe.customers.create({
    email,
    metadata: { user_id: userId }
  });
  
  return customer.id;
}