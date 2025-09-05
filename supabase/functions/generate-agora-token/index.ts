import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

// Agora token generation function
function generateAgoraToken(appId: string, appCert: string, channelName: string, uid: number, role: number, expireTime: number) {
  const now = Math.floor(Date.now() / 1000);
  const privilegeExpireTime = now + expireTime;
  
  // Simple token generation for development
  // In production, you should use the official Agora token generation library
  const token = btoa(`${appId}:${channelName}:${uid}:${role}:${privilegeExpireTime}`);
  return `006${token}`;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      status: 200,
      headers: corsHeaders 
    });
  }

  try {
    const AGORA_APP_ID = Deno.env.get('AGORA_APP_ID');
    const AGORA_APP_CERTIFICATE = Deno.env.get('AGORA_APP_CERTIFICATE');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!AGORA_APP_ID || !AGORA_APP_CERTIFICATE) {
      console.error('Missing Agora credentials');
      return new Response(JSON.stringify({ error: 'Agora credentials not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get auth header for user verification
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create Supabase client with service role for admin operations
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Parse request body
    const { sessionId, role = 'viewer' } = await req.json();

    if (!sessionId) {
      return new Response(JSON.stringify({ error: 'Session ID required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get user from auth header
    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = userData.user.id;

    // Verify session exists and user has permission
    const { data: session, error: sessionError } = await supabase
      .from('live_shopping_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return new Response(JSON.stringify({ error: 'Session not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Generate channel name if not exists
    let channelName = session.agora_channel_name;
    if (!channelName) {
      channelName = `live_session_${sessionId}`;
      
      // Update session with channel name
      await supabase
        .from('live_shopping_sessions')
        .update({ agora_channel_name: channelName })
        .eq('id', sessionId);
    }

    // Determine user role for token generation
    const isHost = session.retailer_id === userId;
    const agoraRole = isHost ? 1 : 2; // 1 = host, 2 = audience
    
    // Generate unique UID for this user session
    const uid = parseInt(userId.replace(/-/g, '').substring(0, 8), 16);
    
    // Token expires in 24 hours
    const expireTime = 24 * 3600;
    
    // Generate Agora token
    const token = generateAgoraToken(
      AGORA_APP_ID,
      AGORA_APP_CERTIFICATE,
      channelName,
      uid,
      agoraRole,
      expireTime
    );

    // Track participant if not host
    if (!isHost) {
      await supabase
        .from('live_session_participants')
        .upsert({
          session_id: sessionId,
          user_id: userId,
          participant_type: role,
          joined_at: new Date().toISOString(),
          is_active: true
        }, {
          onConflict: 'session_id,user_id'
        });
    }

    console.log(`Generated Agora token for user ${userId} in session ${sessionId}`);

    return new Response(JSON.stringify({
      token,
      appId: AGORA_APP_ID,
      channelName,
      uid,
      role: agoraRole,
      isHost
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error generating Agora token:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});