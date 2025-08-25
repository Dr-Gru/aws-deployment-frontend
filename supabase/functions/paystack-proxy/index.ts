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
    
    // Try your staging server first, then fall back to direct calls
    const possibleProxyUrls = [
      `https://stg.urembohub.com/paystack-proxy.php`,
      `http://stg.urembohub.com/paystack-proxy.php`,
    ];
    
    // Ensure endpoint doesn't start with slash and log the exact payload
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.substring(1) : endpoint;
    
    const proxyPayload = {
      path: cleanEndpoint,       // Changed from 'endpoint' to 'path'
      method: method,
      payload: payload || {},
      query: query || {}
    };
    
    console.log('🔍 Clean endpoint:', cleanEndpoint);
    console.log('🔍 Full payload being sent:', JSON.stringify(proxyPayload, null, 2));

    console.log('📡 Trying PHP proxy URLs:', possibleProxyUrls);
    console.log('📡 With payload:', JSON.stringify(proxyPayload, null, 2));
    
    let proxyResponse: Response | null = null;
    let responseText = '';
    let lastError = '';
    
    // Try each URL until one works
    for (const proxyUrl of possibleProxyUrls) {
      try {
        console.log(`🔗 Trying URL: ${proxyUrl}`);
        
        proxyResponse = await fetch(proxyUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Supabase-Edge-Function/1.0',
            'Accept': 'application/json',
          },
          body: JSON.stringify(proxyPayload),
        });

        responseText = await proxyResponse.text();
        console.log(`📋 Response from ${proxyUrl} - Status: ${proxyResponse.status}`);
        console.log(`📋 Response preview:`, responseText.substring(0, 200));
        
        // If we get a response that looks like JSON, use it
        if (responseText.trim().startsWith('{') || responseText.trim().startsWith('[')) {
          console.log(`✅ Got JSON response from: ${proxyUrl}`);
          break;
        } else {
          console.log(`❌ Non-JSON response from ${proxyUrl}, trying next...`);
          lastError = `Got HTML/non-JSON response: ${responseText.substring(0, 100)}`;
        }
        
      } catch (fetchError) {
        console.log(`❌ Error with ${proxyUrl}:`, fetchError);
        lastError = fetchError instanceof Error ? fetchError.message : 'Unknown fetch error';
        continue;
      }
    }
    
    if (!proxyResponse || !responseText.trim().startsWith('{')) {
      return new Response(
        JSON.stringify({
          status: false,
          message: "All PHP proxy URLs failed",
          error: lastError,
          attempted_urls: possibleProxyUrls,
          last_response: responseText.substring(0, 300)
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200
        }
      );
    }
    
    let responseData;
    try {
      responseData = JSON.parse(responseText);
      console.log('✅ Successfully parsed JSON response:', JSON.stringify(responseData, null, 2));
    } catch (parseError) {
      console.error('❌ Failed to parse JSON response:', parseError);
      console.error('❌ Response was:', responseText);
      
      return new Response(
        JSON.stringify({
          status: false,
          message: "PHP proxy returned invalid JSON",
          error: `Failed to parse response as JSON: ${parseError}`,
          response_preview: responseText.substring(0, 300)
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200
        }
      );
    }
    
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