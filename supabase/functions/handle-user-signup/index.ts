import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WebhookPayload {
  type: string;
  table: string;
  record: {
    id: string;
    email: string;
    raw_user_meta_data: {
      role?: string;
      full_name?: string;
      business_name?: string;
      business_phone?: string;
    };
    email_confirmed_at: string | null;
    created_at: string;
  };
  schema: string;
  old_record: null;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    // Create admin client with service role key to bypass RLS
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const payload: WebhookPayload = await req.json();
    
    console.log('🚀 Edge Function: handle-user-signup triggered', {
      type: payload.type,
      table: payload.table,
      userId: payload.record?.id,
      email: payload.record?.email
    });

    // Only handle INSERT events on auth.users
    if (payload.type !== 'INSERT' || payload.table !== 'users') {
      console.log('❌ Ignoring non-INSERT event or wrong table', {
        type: payload.type,
        table: payload.table
      });
      return new Response(JSON.stringify({ message: 'Event ignored' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { record } = payload;
    const userData = record.raw_user_meta_data || {};
    
    // Extract role from metadata, default to 'client'
    const userRole = userData.role || 'client';
    
    console.log('👤 Processing user signup', {
      userId: record.id,
      email: record.email,
      role: userRole,
      metadata: userData
    });

    // Determine onboarding status based on role
    const businessRoles = ['vendor', 'retailer', 'manufacturer'];
    const onboardingStatus = businessRoles.includes(userRole) ? 'pending' : 'approved';
    
    console.log('📋 Setting onboarding status', {
      role: userRole,
      isBusinessUser: businessRoles.includes(userRole),
      onboardingStatus: onboardingStatus
    });

    // Check if profile already exists
    const { data: existingProfile, error: checkError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', record.id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('❌ Error checking existing profile:', checkError);
      throw checkError;
    }

    if (existingProfile) {
      console.log('⚠️ Profile already exists for user', record.id);
      return new Response(JSON.stringify({ 
        message: 'Profile already exists',
        userId: record.id 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create the profile with correct onboarding status
    const profileData = {
      id: record.id,
      email: record.email,
      full_name: userData.full_name || '',
      role: userRole,
      business_name: userData.business_name || null,
      business_phone: userData.business_phone || null,
      onboarding_status: onboardingStatus
    };

    console.log('💾 Creating profile with data:', profileData);

    const { data: newProfile, error: insertError } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single();

    if (insertError) {
      console.error('❌ Error creating profile:', insertError);
      throw insertError;
    }

    console.log('✅ Profile created successfully', {
      userId: newProfile.id,
      role: newProfile.role,
      onboardingStatus: newProfile.onboarding_status
    });

    // Send comprehensive notification about user signup
    console.log("📧 Sending comprehensive signup notification...");
    
    try {
      const isPartner = businessRoles.includes(userRole);
      
      // Send welcome email to user
      await supabase.functions.invoke('comprehensive-notifications', {
        body: {
          type: isPartner ? 'welcome_partner' : 'welcome_user',
          recipientId: record.id,
          payload: {
            loginUrl: 'https://urembo.co.ke/auth',
            role: userRole
          }
        }
      });

      // If it's a partner, also notify admin
      if (isPartner) {
        await supabase.functions.invoke('comprehensive-notifications', {
          body: {
            type: 'admin_new_partner',
            recipientId: record.id,
            payload: {
              adminUrl: 'https://urembo.co.ke/admin/business-verification'
            },
            adminEmails: ['admin@urembo.co.ke', 'partnerships@urembo.co.ke']
          }
        });
      }
      
      console.log('✅ Comprehensive signup notifications sent');
    } catch (emailError) {
      console.error("Failed to send signup notifications:", emailError);
      // Don't fail the request for email errors
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Profile created successfully',
      profile: newProfile
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('💥 Edge Function Error:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      details: error.stack 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});