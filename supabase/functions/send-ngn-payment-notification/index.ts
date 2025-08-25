import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NGNPaymentNotificationRequest {
  type: 'payment_successful' | 'payout_initiated' | 'order_created' | 'commission_deducted';
  user_email: string;
  user_name: string;
  payment_data: {
    amount?: number;
    currency: 'NGN';
    order_id?: string;
    reference?: string;
    commission_rate?: number;
    commission_amount?: number;
    net_amount?: number;
    gross_amount?: number;
  };
  dashboard_url?: string;
}

// Email templates for NGN payments
const generateNGNEmailTemplate = (type: string, data: any): { subject: string; html: string } => {
  const formatNGN = (amount: number) => `₦${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  
  switch (type) {
    case 'payment_successful':
      return {
        subject: `Payment Successful - ${formatNGN(data.payment_data.amount)}`,
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #28a745, #20c997); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">Payment Successful! 🎉</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Your NGN payment has been confirmed</p>
            </div>
            
            <div style="padding: 30px; background: white;">
              <p style="font-size: 16px; margin-bottom: 20px;">Hi ${data.user_name},</p>
              
              <p>Your payment has been successfully processed in Nigerian Naira!</p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #28a745; margin-top: 0;">Payment Details</h3>
                <p><strong>Amount:</strong> ${formatNGN(data.payment_data.amount)}</p>
                <p><strong>Currency:</strong> Nigerian Naira (NGN)</p>
                <p><strong>Order ID:</strong> ${data.payment_data.order_id}</p>
                <p><strong>Reference:</strong> ${data.payment_data.reference}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
              </div>
              
              <p>Your order is now being processed. You'll receive another email when your order ships.</p>
              
              ${data.dashboard_url ? `
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${data.dashboard_url}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                    View Order Details
                  </a>
                </div>
              ` : ''}
              
              <p style="color: #666; font-size: 14px; margin-top: 30px;">
                Thank you for choosing Urembo Hub! 🇳🇬
              </p>
            </div>
          </div>
        `
      };

    case 'payout_initiated':
      return {
        subject: `Payout Initiated - ${formatNGN(data.payment_data.net_amount)}`,
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #17a2b8, #007bff); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">Payout Initiated 💰</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Your NGN payout is on the way</p>
            </div>
            
            <div style="padding: 30px; background: white;">
              <p style="font-size: 16px; margin-bottom: 20px;">Hi ${data.user_name},</p>
              
              <p>We've initiated a payout to your account in Nigerian Naira!</p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #17a2b8; margin-top: 0;">Payout Breakdown</h3>
                <p><strong>Gross Amount:</strong> ${formatNGN(data.payment_data.gross_amount || 0)}</p>
                <p><strong>Commission (${data.payment_data.commission_rate || 0}%):</strong> -${formatNGN(data.payment_data.commission_amount || 0)}</p>
                <p><strong>Net Payout:</strong> ${formatNGN(data.payment_data.net_amount)}</p>
                <p><strong>Currency:</strong> Nigerian Naira (NGN)</p>
              </div>
              
              <p>Your payout will be processed within 1-3 business days and will appear in your registered bank account.</p>
              
              ${data.dashboard_url ? `
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${data.dashboard_url}" style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                    View Payout History
                  </a>
                </div>
              ` : ''}
              
              <p style="color: #666; font-size: 14px; margin-top: 30px;">
                Thank you for being a valued partner! 🇳🇬
              </p>
            </div>
          </div>
        `
      };

    case 'order_created':
      return {
        subject: `New Order - ${formatNGN(data.payment_data.amount)}`,
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #007bff, #6610f2); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">New Order Created! 🛍️</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Complete your payment in NGN</p>
            </div>
            
            <div style="padding: 30px; background: white;">
              <p style="font-size: 16px; margin-bottom: 20px;">Hi ${data.user_name},</p>
              
              <p>Your order has been created and is ready for payment in Nigerian Naira!</p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #007bff; margin-top: 0;">Order Summary</h3>
                <p><strong>Order ID:</strong> ${data.payment_data.order_id}</p>
                <p><strong>Total Amount:</strong> ${formatNGN(data.payment_data.amount)}</p>
                <p><strong>Currency:</strong> Nigerian Naira (NGN)</p>
                <p><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
              </div>
              
              <p>Please complete your payment to confirm this order. All payments are processed securely in Nigerian Naira.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="#" style="background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                  Complete Payment (${formatNGN(data.payment_data.amount)})
                </a>
              </div>
              
              <p style="color: #666; font-size: 14px; margin-top: 30px;">
                This order will expire in 24 hours if payment is not completed. 🇳🇬
              </p>
            </div>
          </div>
        `
      };

    case 'commission_deducted':
      return {
        subject: `Commission Processed - ${formatNGN(data.payment_data.commission_amount)}`,
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #6c757d, #495057); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">Commission Processed 📊</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Your NGN earnings breakdown</p>
            </div>
            
            <div style="padding: 30px; background: white;">
              <p style="font-size: 16px; margin-bottom: 20px;">Hi ${data.user_name},</p>
              
              <p>A commission has been processed for a recent transaction in Nigerian Naira.</p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #6c757d; margin-top: 0;">Commission Details</h3>
                <p><strong>Transaction Amount:</strong> ${formatNGN(data.payment_data.gross_amount || 0)}</p>
                <p><strong>Commission Rate:</strong> ${data.payment_data.commission_rate || 0}%</p>
                <p><strong>Commission Amount:</strong> ${formatNGN(data.payment_data.commission_amount)}</p>
                <p><strong>Your Net Earnings:</strong> ${formatNGN(data.payment_data.net_amount)}</p>
                <p><strong>Currency:</strong> Nigerian Naira (NGN)</p>
              </div>
              
              <p>Your net earnings will be available for payout once any escrow conditions are met.</p>
              
              ${data.dashboard_url ? `
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${data.dashboard_url}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                    View Financial Dashboard
                  </a>
                </div>
              ` : ''}
              
              <p style="color: #666; font-size: 14px; margin-top: 30px;">
                All commission calculations are transparent and available in your dashboard. 🇳🇬
              </p>
            </div>
          </div>
        `
      };

    default:
      return {
        subject: 'Urembo Hub Notification',
        html: '<p>You have a new notification from Urembo Hub.</p>'
      };
  }
};

serve(async (req) => {
  console.log('📧 NGN Payment notification started, method:', req.method);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Check environment variables
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !RESEND_API_KEY) {
      console.error("❌ Missing environment variables");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // Initialize services
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const resend = new Resend(RESEND_API_KEY);

    // Parse request
    const notificationRequest: NGNPaymentNotificationRequest = await req.json();
    console.log('📧 Processing NGN notification:', notificationRequest.type);

    // Generate email template
    const emailTemplate = generateNGNEmailTemplate(notificationRequest.type, notificationRequest);

    // Send email
    const emailResult = await resend.emails.send({
      from: 'Urembo Hub <noreply@urembohub.com>',
      to: [notificationRequest.user_email],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    if (emailResult.error) {
      console.error('❌ Email send error:', emailResult.error);
      throw new Error(`Failed to send email: ${emailResult.error.message}`);
    }

    // Log notification
    await supabase.from('notification_logs').insert({
      user_id: notificationRequest.user_email, // Using email as fallback
      type: notificationRequest.type,
      channel: 'email',
      payload: notificationRequest,
      sent_at: new Date().toISOString(),
    });

    console.log('✅ NGN payment notification sent successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'NGN payment notification sent successfully',
        email_id: emailResult.data?.id
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('❌ NGN notification error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});