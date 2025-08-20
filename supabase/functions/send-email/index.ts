import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SendEmailRequest {
  to_email: string;
  to_name?: string;
  from_email: string;
  from_name: string;
  reply_to?: string;
  subject: string;
  html_body: string;
  track_opens?: boolean;
  track_clicks?: boolean;
  template_id: string;
  variables: Record<string, any>;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestData: SendEmailRequest = await req.json();
    
    console.log('📧 Sending email:', {
      template_id: requestData.template_id,
      to_email: requestData.to_email,
      subject: requestData.subject
    });

    // For now, we'll simulate email sending since Resend isn't configured yet
    // In production, you would integrate with Resend, SendGrid, or another provider
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Log email content for development/testing
    console.log('📧 Email HTML preview (first 200 chars):', 
      requestData.html_body.substring(0, 200) + '...'
    );

    // In production, replace this with actual email sending:
    /*
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    
    const emailResponse = await resend.emails.send({
      from: `${requestData.from_name} <${requestData.from_email}>`,
      to: [requestData.to_email],
      subject: requestData.subject,
      html: requestData.html_body,
      reply_to: requestData.reply_to,
    });
    
    if (emailResponse.error) {
      throw new Error(emailResponse.error.message);
    }
    */

    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully',
        template_id: requestData.template_id,
        simulated: true // Remove this in production
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );

  } catch (error: any) {
    console.error('❌ Error sending email:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Failed to send email' 
      }),
      {
        status: 500,
        headers: { 
          'Content-Type': 'application/json', 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);