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

    // Keep existing detailed email logic as fallback
      console.log('📧 Sending business user welcome email');
      
      try {
        // Send welcome email to the new business user
        const welcomeEmailResponse = await supabase.functions.invoke('send-email', {
          body: {
            to_email: record.email,
            to_name: userData.full_name || 'New Business Partner',
            from_email: 'noreply@resend.dev',
            from_name: 'Urembo Hub',
            subject: 'Welcome to Urembo Hub - Account Created Successfully',
            html_body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Welcome to Urembo Hub!</h1>
                <p>Hi ${userData.full_name || 'there'},</p>
                <p>Thank you for creating your ${userRole} account with Urembo Hub!</p>
                <p>Your account has been created and is currently under review by our team. We'll verify your business information and approve your account within 24-48 hours.</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
                  <p><strong>Account Details:</strong></p>
                  <ul>
                    <li>Email: ${record.email}</li>
                    <li>Role: ${userRole.charAt(0).toUpperCase() + userRole.slice(1)}</li>
                    <li>Business Name: ${userData.business_name || 'Not provided'}</li>
                    <li>Status: Pending Review</li>
                  </ul>
                </div>
                <p>You'll receive another email once your account has been approved and you can start using all our business features.</p>
                <p>In the meantime, feel free to browse our platform and familiarize yourself with our services.</p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="https://preview--hub-commerce-sphere.lovable.app" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Browse Platform</a>
                </div>
                <p>Best regards,<br>The Urembo Hub Team</p>
              </div>
            `,
            template_id: 'onboarding-account-created',
            variables: {
              user_name: userData.full_name || record.email,
              company_name: 'Urembo Hub',
              base_url: 'https://preview--hub-commerce-sphere.lovable.app',
              user_role: userRole,
              business_name: userData.business_name
            }
          }
        });

        if (welcomeEmailResponse.error) {
          console.error('❌ Failed to send welcome email:', welcomeEmailResponse.error);
        } else {
          console.log('✅ Welcome email sent successfully');
        }

        // Send admin notification email
        const adminEmailResponse = await supabase.functions.invoke('send-email', {
          body: {
            to_email: 'admin@urembohub.com', // Replace with actual admin email
            to_name: 'Admin Team',
            from_email: 'noreply@resend.dev',
            from_name: 'Urembo Hub System',
            subject: `New ${userRole.charAt(0).toUpperCase() + userRole.slice(1)} Registration - Review Required`,
            html_body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333;">New Business Registration</h1>
                <p>A new ${userRole} has registered and requires review:</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
                  <p><strong>Registration Details:</strong></p>
                  <ul>
                    <li>Name: ${userData.full_name || 'Not provided'}</li>
                    <li>Email: ${record.email}</li>
                    <li>Role: ${userRole.charAt(0).toUpperCase() + userRole.slice(1)}</li>
                    <li>Business Name: ${userData.business_name || 'Not provided'}</li>
                    <li>Business Phone: ${userData.business_phone || 'Not provided'}</li>
                    <li>Registration Date: ${new Date().toLocaleString()}</li>
                  </ul>
                </div>
                <p>Please review this registration in the admin dashboard and approve or request additional information.</p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="https://preview--hub-commerce-sphere.lovable.app/admin/dashboard" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Review in Admin Dashboard</a>
                </div>
              </div>
            `,
            template_id: 'admin-new-registration',
            variables: {
              user_name: userData.full_name || record.email,
              user_email: record.email,
              user_role: userRole,
              business_name: userData.business_name,
              registration_date: new Date().toISOString()
            }
          }
        });

        if (adminEmailResponse.error) {
          console.error('❌ Failed to send admin notification email:', adminEmailResponse.error);
        } else {
          console.log('✅ Admin notification email sent successfully');
        }

      } catch (emailError) {
        console.error('❌ Error sending business user emails:', emailError);
        // Don't fail the signup process if emails fail
      }
    } else if (userRole === 'client') {
      // Send welcome email for client users
      console.log('📧 Sending client welcome email');
      
      try {
        const clientWelcomeResponse = await supabase.functions.invoke('send-email', {
          body: {
            to_email: record.email,
            to_name: userData.full_name || 'Valued Customer',
            from_email: 'noreply@resend.dev',
            from_name: 'Urembo Hub',
            subject: 'Welcome to Urembo Hub - Your Account is Ready!',
            html_body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Welcome to Urembo Hub!</h1>
                <p>Hi ${userData.full_name || 'there'},</p>
                <p>Thank you for joining Urembo Hub! Your client account has been created and is ready to use.</p>
                <p>You can now:</p>
                <ul style="margin: 15px 0; padding-left: 20px;">
                  <li>Browse and purchase products from verified retailers</li>
                  <li>Book services from professional vendors</li>
                  <li>Track your orders and appointments</li>
                  <li>Leave reviews and feedback</li>
                  <li>Manage your profile and preferences</li>
                </ul>
                <p>Start exploring our platform to discover amazing products and services!</p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="https://preview--hub-commerce-sphere.lovable.app" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Start Shopping</a>
                </div>
                <p>Best regards,<br>The Urembo Hub Team</p>
              </div>
            `,
            template_id: 'client-welcome',
            variables: {
              user_name: userData.full_name || record.email,
              company_name: 'Urembo Hub',
              base_url: 'https://preview--hub-commerce-sphere.lovable.app'
            }
          }
        });

        if (clientWelcomeResponse.error) {
          console.error('❌ Failed to send client welcome email:', clientWelcomeResponse.error);
        } else {
          console.log('✅ Client welcome email sent successfully');
        }

        // Send admin notification for new client
        const adminClientNotificationResponse = await supabase.functions.invoke('send-email', {
          body: {
            to_email: 'admin@urembohub.com',
            to_name: 'Admin Team',
            from_email: 'noreply@resend.dev',
            from_name: 'Urembo Hub System',
            subject: 'New Client Registration',
            html_body: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333;">New Client Registration</h1>
                <p>A new client has registered on the platform:</p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
                  <p><strong>Client Details:</strong></p>
                  <ul>
                    <li>Name: ${userData.full_name || 'Not provided'}</li>
                    <li>Email: ${record.email}</li>
                    <li>Registration Date: ${new Date().toLocaleString()}</li>
                  </ul>
                </div>
                <p>The client account is active and ready to use immediately.</p>
              </div>
            `,
            template_id: 'admin-new-client',
            variables: {
              user_name: userData.full_name || record.email,
              user_email: record.email,
              registration_date: new Date().toISOString()
            }
          }
        });

        if (adminClientNotificationResponse.error) {
          console.error('❌ Failed to send admin client notification:', adminClientNotificationResponse.error);
        } else {
          console.log('✅ Admin client notification sent successfully');
        }

      } catch (emailError) {
        console.error('❌ Error sending client emails:', emailError);
        // Don't fail the signup process if emails fail
      }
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