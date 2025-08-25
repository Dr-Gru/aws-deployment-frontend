import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface StatusEmailRequest {
  user_id: string;
  user_email: string;
  user_name?: string;
  user_role: string;
  business_name?: string;
  status: 'approved' | 'rejected' | 'revision_requested';
  rejection_reason?: string;
  admin_notes?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const payload: StatusEmailRequest = await req.json();
    
    console.log('📧 Sending onboarding status email:', {
      user_id: payload.user_id,
      user_email: payload.user_email,
      status: payload.status,
      user_role: payload.user_role
    });

    // Determine email content based on status
    let subject: string;
    let htmlBody: string;
    let templateId: string;

    if (payload.status === 'approved') {
      subject = `Congratulations! Your ${payload.user_role.charAt(0).toUpperCase() + payload.user_role.slice(1)} Account is Approved`;
      templateId = 'onboarding-approved';
      htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #28a745; text-align: center;">Account Approved! 🎉</h1>
          <p>Hi ${payload.user_name || 'there'},</p>
          <p>Great news! Your ${payload.user_role} account with Urembo Hub has been approved!</p>
          <p>You now have full access to all our platform features:</p>
          <ul style="margin: 15px 0; padding-left: 20px;">
            <li>List and manage your ${payload.user_role === 'vendor' ? 'services' : 'products'}</li>
            <li>Accept orders and process payments</li>
            <li>Access advanced analytics and reports</li>
            <li>Connect with customers and partners</li>
            <li>Manage your business profile</li>
          </ul>
          <div style="background-color: #d4edda; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p><strong>What's Next?</strong></p>
            <p style="margin: 5px 0;">1. Complete your business profile<br>
            2. Add your first ${payload.user_role === 'vendor' ? 'services' : 'products'}<br>
            3. Set up your payment details</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://preview--hub-commerce-sphere.lovable.app/dashboard" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Access Your Dashboard</a>
          </div>
          <p>Welcome to the Urembo Hub community!</p>
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      `;
    } else if (payload.status === 'rejected') {
      subject = `Account Review Required - ${payload.user_role.charAt(0).toUpperCase() + payload.user_role.slice(1)} Application`;
      templateId = 'onboarding-rejected';
      htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #dc3545; text-align: center;">Additional Information Required</h1>
          <p>Hi ${payload.user_name || 'there'},</p>
          <p>Thank you for your interest in joining Urembo Hub as a ${payload.user_role}.</p>
          <p>After reviewing your application, we need some additional information before we can approve your account:</p>
          <div style="background-color: #f8d7da; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #dc3545;">
            <p style="margin: 0; font-weight: 500;">Reason for Review:</p>
            <p style="margin: 5px 0 0 0;">${payload.rejection_reason || 'Please contact support for specific details'}</p>
          </div>
          ${payload.admin_notes ? `
          <div style="background-color: #e2e3e5; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; font-weight: 500;">Admin Notes:</p>
            <p style="margin: 5px 0 0 0;">${payload.admin_notes}</p>
          </div>
          ` : ''}
          <p>Please update your profile with the required information and resubmit for review. Our team will review your updated application within 24-48 hours.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://preview--hub-commerce-sphere.lovable.app/onboarding" style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Update Application</a>
          </div>
          <p>If you have any questions, please don't hesitate to contact our support team.</p>
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      `;
    } else { // revision_requested
      subject = `Action Required - ${payload.user_role.charAt(0).toUpperCase() + payload.user_role.slice(1)} Application Update Needed`;
      templateId = 'onboarding-revision';
      htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #ffc107; text-align: center;">Application Update Required</h1>
          <p>Hi ${payload.user_name || 'there'},</p>
          <p>We've reviewed your ${payload.user_role} application and need some updates before we can proceed with approval.</p>
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <p style="margin: 0; font-weight: 500;">Required Updates:</p>
            <p style="margin: 5px 0 0 0;">${payload.rejection_reason || 'Please review and update your application details'}</p>
          </div>
          ${payload.admin_notes ? `
          <div style="background-color: #e2e3e5; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; font-weight: 500;">Additional Notes:</p>
            <p style="margin: 5px 0 0 0;">${payload.admin_notes}</p>
          </div>
          ` : ''}
          <p>Please make the requested updates to your application. Once submitted, our team will complete the review process quickly.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://preview--hub-commerce-sphere.lovable.app/onboarding" style="background-color: #ffc107; color: #212529; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Update Application</a>
          </div>
          <p>Thank you for your patience as we work to get you onboarded!</p>
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      `;
    }

    // Send the status email
    const emailResponse = await supabase.functions.invoke('send-email', {
      body: {
        to_email: payload.user_email,
        to_name: payload.user_name || 'Business Partner',
        from_email: 'noreply@resend.dev',
        from_name: 'Urembo Hub',
        subject: subject,
        html_body: htmlBody,
        template_id: templateId,
        variables: {
          user_name: payload.user_name || payload.user_email,
          user_role: payload.user_role,
          business_name: payload.business_name,
          status: payload.status,
          rejection_reason: payload.rejection_reason,
          admin_notes: payload.admin_notes,
          company_name: 'Urembo Hub',
          base_url: 'https://preview--hub-commerce-sphere.lovable.app'
        }
      }
    });

    if (emailResponse.error) {
      console.error('❌ Failed to send status email:', emailResponse.error);
      throw new Error(`Failed to send status email: ${emailResponse.error}`);
    }

    console.log('✅ Onboarding status email sent successfully');

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Status email sent successfully',
      template_id: templateId
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('💥 Error in send-onboarding-status-email:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      details: error.stack 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});