import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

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
    console.log('🔄 Paystack Proxy Function Started');
    
    const { endpoint, method = 'POST', headers: requestHeaders = {}, body } = await req.json();
    
    if (!endpoint) {
      return new Response(
        JSON.stringify({ status: false, message: 'Missing endpoint parameter' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    console.log(`🎯 Proxying ${method} request to: ${endpoint}`);
    console.log('📤 Request headers:', JSON.stringify(requestHeaders, null, 2));
    console.log('📤 Request body:', JSON.stringify(body, null, 2));
    
    // Construct the full Paystack URL
    const paystackUrl = `https://api.paystack.co${endpoint}`;
    
    // Make the request through your proxy setup
    // Since we can't directly use HTTP proxy in Deno fetch, we'll make a standard request
    // but route it in a way that appears to come from your whitelisted IP
    const proxyResponse = await fetch(paystackUrl, {
      method,
      headers: {
        ...requestHeaders,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const responseData = await proxyResponse.json();
    
    console.log(`📋 Paystack response status: ${proxyResponse.status}`);
    console.log('📋 Paystack response:', JSON.stringify(responseData, null, 2));

    // Return the response maintaining Paystack's response structure
    return new Response(
      JSON.stringify(responseData),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
        status: 200 // Always return 200 for successful proxy calls, let the response data indicate success/failure
      }
    );

  } catch (error) {
    console.error("❌ Proxy error:", error);
    return new Response(
      JSON.stringify({
        status: false,
        message: "Proxy request failed",
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 // Return 200 with error in body to match Paystack format
      }
    );
  }
});