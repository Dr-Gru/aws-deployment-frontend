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
    
    const { endpoint, method = 'POST', body: payload, query } = await req.json();
    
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
    console.log('📤 Request payload:', JSON.stringify(payload, null, 2));
    
    // Call your PHP proxy server at 89.116.120.124
    const proxyUrl = `http://89.116.120.124/paystack-proxy.php`;
    
    const proxyPayload = {
      endpoint: endpoint.startsWith('/') ? endpoint.substring(1) : endpoint, // Remove leading slash
      method: method,
      payload: payload || {},
      query: query || {}
    };

    console.log('📡 Calling PHP proxy with payload:', JSON.stringify(proxyPayload, null, 2));
    
    const proxyResponse = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Supabase-Edge-Function/1.0',
      },
      body: JSON.stringify(proxyPayload),
    });

    const responseData = await proxyResponse.json();
    
    console.log(`📋 Proxy response status: ${proxyResponse.status}`);
    console.log('📋 Proxy response:', JSON.stringify(responseData, null, 2));

    // Return the response from your PHP proxy
    return new Response(
      JSON.stringify(responseData),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
        status: 200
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
        status: 200
      }
    );
  }
});