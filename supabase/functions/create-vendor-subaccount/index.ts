
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateSubaccountRequest {
  userId: string;
  businessName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  commissionPercentage?: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🚀 Vendor subaccount function started');
    
    // Validate required environment variables inside the handler
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");

    console.log('🔍 Environment check:', {
      SUPABASE_URL: !!SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY: !!SUPABASE_SERVICE_ROLE_KEY,
      PAYSTACK_SECRET_KEY: !!PAYSTACK_SECRET_KEY,
    });

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !PAYSTACK_SECRET_KEY) {
      console.error("❌ Missing required environment variables", {
        SUPABASE_URL: !!SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY: !!SUPABASE_SERVICE_ROLE_KEY,
        PAYSTACK_SECRET_KEY: !!PAYSTACK_SECRET_KEY,
      });
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Server configuration error - missing environment variables"
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      );
    }

    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false }
    });
    const requestData: CreateSubaccountRequest = await req.json();
    console.log('📝 Creating Paystack subaccount for user:', requestData.userId);

    // Validate required fields
    if (!requestData.userId || !requestData.businessName || !requestData.bankCode || 
        !requestData.accountNumber || !requestData.accountName) {
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Missing required fields: userId, businessName, bankCode, accountNumber, accountName",
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    // Get user profile to determine commission rate
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('role, business_name, email')
      .eq('id', requestData.userId)
      .single();

    if (profileError || !userProfile) {
      console.error('❌ User profile not found:', profileError);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "User profile not found",
          details: profileError
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404 
        }
      );
    }

    // Get commission rate for user's role
    const { data: commissionSetting, error: commissionError } = await supabase
      .from('commission_settings')
      .select('commission_rate')
      .eq('role', userProfile.role)
      .eq('is_active', true)
      .single();

    const commissionPercentage = requestData.commissionPercentage || 
      (commissionSetting?.commission_rate || 5); // Default 5% if not found

    console.log(`💰 Using commission rate: ${commissionPercentage}% for role: ${userProfile.role}`);

    // Call Paystack Create Subaccount API
    const paystackPayload = {
      business_name: requestData.businessName,
      settlement_bank: requestData.bankCode,
      account_number: requestData.accountNumber,
      percentage_charge: commissionPercentage,
      description: `${userProfile.role} account for ${requestData.businessName}`,
      primary_contact_email: userProfile.email,
      primary_contact_name: requestData.accountName,
      primary_contact_phone: null, // Optional
      metadata: {
        user_id: requestData.userId,
        role: userProfile.role,
        created_via: "supabase_function"
      }
    };

    console.log('🔄 Calling Paystack API with payload:', JSON.stringify(paystackPayload, null, 2));

    // Route through proxy function to handle IP restrictions
    const proxyPayload = {
      endpoint: '/subaccount',
      method: 'POST',
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: paystackPayload
    };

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
          status: 500 
        }
      );
    }

    const paystackResult = paystackResponse.data;

    console.log('📋 Paystack API response:', JSON.stringify(paystackResult, null, 2));

    if (!paystackResult.status) {
      console.error("❌ Paystack API error:", paystackResult);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Failed to create Paystack subaccount",
          details: {
            paystack_error: paystackResult.message || "Unknown Paystack error",
            paystack_response: paystackResult
          }
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    // Save subaccount_code and payment details in user profile
    const updateData = {
      payment_account_details: {
        ...requestData,
        subaccount_code: paystackResult.data.subaccount_code,
        paystack_account_id: paystackResult.data.id,
        commission_percentage: commissionPercentage,
        created_at: new Date().toISOString()
      },
      payment_details_verified: true,
      updated_at: new Date().toISOString()
    };

    const { data: updateResult, error: updateError } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", requestData.userId)
      .select()
      .single();

    if (updateError) {
      console.error("❌ Supabase DB update error:", updateError);
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Database update failed",
          details: {
            supabase_error: updateError.message,
            error_details: updateError
          }
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      );
    }

    console.log('✅ Vendor subaccount created successfully:', paystackResult.data.subaccount_code);

    return new Response(
      JSON.stringify({
        status: "success",
        message: "Vendor subaccount created successfully",
        data: {
          subaccount_code: paystackResult.data.subaccount_code,
          paystack_account_id: paystackResult.data.id,
          business_name: requestData.businessName,
          commission_percentage: commissionPercentage
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error("❌ Unexpected server error:", error);
    return new Response(
      JSON.stringify({
        status: "error",
        message: "Unexpected server error",
        details: {
          error_message: error instanceof Error ? error.message : "Unknown error",
          stack_trace: error instanceof Error ? error.stack : undefined
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
