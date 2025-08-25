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
        JSON.stringify({ error: 'Missing endpoint parameter' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }

    console.log(`🎯 Proxying ${method} request to: ${endpoint}`);
    
    // Construct the full Paystack URL
    const paystackUrl = `https://api.paystack.co${endpoint}`;
    
    // Forward the request through your proxy server
    const proxyResponse = await fetch(paystackUrl, {
      method,
      headers: {
        ...requestHeaders,
        'User-Agent': 'Mozilla/5.0 (compatible; Proxy-Agent)',
        'X-Forwarded-For': '89.116.120.124', // Your proxy IP
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const responseData = await proxyResponse.json();
    
    console.log(`📋 Paystack response status: ${proxyResponse.status}`);
    console.log('📋 Paystack response:', JSON.stringify(responseData, null, 2));

    return new Response(
      JSON.stringify(responseData),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
        status: proxyResponse.status 
      }
    );

  } catch (error) {
    console.error("❌ Proxy error:", error);
    return new Response(
      JSON.stringify({
        error: "Proxy request failed",
        details: error instanceof Error ? error.message : "Unknown error"
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});