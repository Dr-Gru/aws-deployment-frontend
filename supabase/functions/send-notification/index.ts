import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SendNotificationRequest {
  userId: string;
  orderId?: string;
  channel: "email" | "whatsapp" | "sms";
  type: "service_complete" | "service_confirm" | "payout_release" | "dispute_open" | "dispute_resolved" | "auto_release_reminder";
  payload: any;
}

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { userId, orderId, channel, type, payload }: SendNotificationRequest = await req.json();

    console.log(`🔄 Sending ${channel} notification of type ${type} to user ${userId}`);

    // Get user details
    const { data: userProfile, error: userError } = await supabaseAdmin
      .from("profiles")
      .select("email, full_name")
      .eq("id", userId)
      .single();

    if (userError || !userProfile) {
      console.error("User not found:", userError);
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let notificationSent = false;
    let errorMessage: string | null = null;

    // Route notification based on channel
    switch (channel) {
      case "email":
        try {
          await sendEmailNotification(userProfile.email, userProfile.full_name, type, payload);
          notificationSent = true;
        } catch (error) {
          console.error("Email notification failed:", error);
          errorMessage = error.message;
        }
        break;

      case "whatsapp":
        // Future implementation with Twilio
        console.log("WhatsApp notifications not yet implemented");
        errorMessage = "WhatsApp notifications not yet implemented";
        break;

      case "sms":
        // Future implementation with Twilio
        console.log("SMS notifications not yet implemented");
        errorMessage = "SMS notifications not yet implemented";
        break;

      default:
        errorMessage = `Unsupported notification channel: ${channel}`;
    }

    // Log notification attempt
    await supabaseAdmin
      .from("notification_logs")
      .insert({
        user_id: userId,
        order_id: orderId || null,
        channel,
        type,
        payload,
        sent_at: notificationSent ? new Date().toISOString() : null,
        failed_at: !notificationSent ? new Date().toISOString() : null,
        error_message: errorMessage,
      });

    if (notificationSent) {
      console.log(`✅ ${channel} notification sent to ${userProfile.email}`);
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } else {
      return new Response(JSON.stringify({ error: errorMessage }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

  } catch (error) {
    console.error("Error in send-notification function:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function sendEmailNotification(
  email: string, 
  name: string, 
  type: string, 
  payload: any
): Promise<void> {
  const templates = {
    service_complete: {
      subject: "🎉 Service Completed - Please Confirm",
      html: `
        <h2>Hi ${name}!</h2>
        <p><strong>${payload.vendorName}</strong> has marked your service as completed.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Order Details</h3>
          <p><strong>Order ID:</strong> ${payload.orderId}</p>
          <p><strong>Service:</strong> ${payload.serviceName}</p>
          ${payload.notes ? `<p><strong>Vendor Notes:</strong> ${payload.notes}</p>` : ''}
        </div>

        <p>Please confirm if you're satisfied with the service. If you don't confirm within ${payload.autoReleaseHours} hours, funds will be automatically released to the vendor.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.confirmationUrl}" style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Confirm Service Completion
          </a>
        </div>

        <p><small>Having issues? You can also confirm this in your dashboard or contact support.</small></p>
      `,
    },

    payout_release: {
      subject: payload.isClientNotification ? "✅ Payment Released" : "💰 Payment Received",
      html: payload.isClientNotification ? `
        <h2>Hi ${name}!</h2>
        <p>The payment for order <strong>${payload.orderId}</strong> has been released to the vendor.</p>
        <p>Thank you for using our platform!</p>
      ` : `
        <h2>Hi ${name}!</h2>
        <p>Great news! Your payment has been processed for order <strong>${payload.orderId}</strong>.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Payment Details</h3>
          <p><strong>Amount:</strong> KSH ${payload.payoutAmount}</p>
          <p><strong>Payout ID:</strong> ${payload.payoutId}</p>
          ${payload.paystackTransactionId ? `<p><strong>Transaction ID:</strong> ${payload.paystackTransactionId}</p>` : ''}
          ${payload.isAutoRelease ? '<p><em>This was an automatic release after 48 hours.</em></p>' : ''}
        </div>

        <p>The funds should appear in your account within 24 hours.</p>
      `,
    },

    dispute_open: {
      subject: "⚠️ Dispute Opened",
      html: payload.isAdminNotification ? `
        <h2>New Dispute Alert</h2>
        <p>A dispute has been opened for order <strong>${payload.orderId}</strong>.</p>
        
        <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Dispute Details</h3>
          <p><strong>Dispute ID:</strong> ${payload.disputeId}</p>
          <p><strong>Reason:</strong> ${payload.reason}</p>
        </div>

        <p>Please review this dispute in the admin dashboard.</p>
      ` : `
        <h2>Hi ${name}!</h2>
        <p>A dispute has been opened for your order <strong>${payload.orderId}</strong>.</p>
        
        <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Dispute Details</h3>
          <p><strong>Dispute ID:</strong> ${payload.disputeId}</p>
          <p><strong>Reason:</strong> ${payload.reason}</p>
          <p><strong>Opened by:</strong> ${payload.clientName}</p>
        </div>

        <p>Our support team will review this dispute and contact you soon. The payment is currently on hold.</p>
      `,
    },

    auto_release_reminder: {
      subject: "⏰ Service Completion Reminder",
      html: `
        <h2>Hi ${name}!</h2>
        <p>This is a reminder that a service was marked as completed 24 hours ago.</p>
        
        <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Order ID:</strong> ${payload.orderId}</p>
          <p>If you don't confirm within the next 24 hours, the payment will be automatically released to the vendor.</p>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.confirmationUrl}" style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Confirm Service Now
          </a>
        </div>
      `,
    },
  };

  const template = templates[type as keyof typeof templates];
  
  if (!template) {
    throw new Error(`Unknown notification type: ${type}`);
  }

  const { error } = await resend.emails.send({
    from: "noreply@platform.com",
    to: email,
    subject: template.subject,
    html: template.html,
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
}