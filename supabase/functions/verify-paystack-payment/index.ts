import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VerificationRequest {
  reference: string;
  orderId?: string;
}

serve(async (req) => {
  console.log('🚀 Paystack verification function started, method:', req.method);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('✅ CORS preflight handled');
    return new Response(null, { 
      headers: corsHeaders,
      status: 200 
    });
  }

  try {
    console.log('📥 Processing verification request');
    
    // Check environment variables
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    const supabaseKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    
    if (!SUPABASE_URL || !supabaseKey) {
      console.error("❌ Missing critical environment variables");
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Server configuration error"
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
    let verificationRequest: VerificationRequest;
    try {
      const rawBody = await req.text();
      console.log('📝 Raw request body:', rawBody);
      verificationRequest = JSON.parse(rawBody);
      console.log('🔍 Parsed verification request:', JSON.stringify(verificationRequest, null, 2));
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
    if (!verificationRequest.reference) {
      console.error('❌ Missing reference');
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Missing required field: reference"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    console.log('🔍 Verifying transaction with reference:', verificationRequest.reference);

    // Verify transaction via proxy
    const verifyResponse = await fetch(
      `https://stg.urembohub.com/paystack-proxy.php?path=transaction/verify/${verificationRequest.reference}`,
      {
        method: 'GET',
      }
    );

    const verifyData = await verifyResponse.json();
    console.log('📋 Paystack verification response:', JSON.stringify(verifyData, null, 2));

    if (!verifyResponse.ok || !verifyData.status) {
      console.error('❌ Paystack verification failed:', verifyData);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Payment verification failed",
          details: verifyData.message || "Unknown verification error"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Check if payment was successful
    if (verifyData.data.status === 'success') {
      console.log('✅ Payment verified successfully');

      // Update payment record in database
      const { error: paymentUpdateError } = await supabase
        .from('payments')
        .update({
          status: 'completed',
          provider_response: verifyData,
          updated_at: new Date().toISOString()
        })
        .eq('provider_transaction_id', verificationRequest.reference);

      if (paymentUpdateError) {
        console.error('⚠️ Error updating payment record:', paymentUpdateError);
      }

      // If orderId is provided, update order status
      if (verificationRequest.orderId) {
        const { error: orderUpdateError } = await supabase
          .from('orders')
          .update({
            status: 'paid',
            updated_at: new Date().toISOString()
          })
          .eq('id', verificationRequest.orderId);

        if (orderUpdateError) {
          console.error('⚠️ Error updating order status:', orderUpdateError);
        }
      }

      return new Response(
        JSON.stringify({
          status: "success",
          message: "Payment verified successfully",
          success: true,
          data: verifyData.data
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    } else {
      console.log('❌ Payment verification failed - transaction not successful');
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Payment verification failed",
          success: false,
          details: `Transaction status: ${verifyData.data.status}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

  } catch (error) {
    console.error('❌ Unexpected verification error:', error);
    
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