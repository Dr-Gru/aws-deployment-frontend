import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

interface NotificationRequest {
  type: 'welcome_user' | 'welcome_partner' | 'partner_approved' | 'partner_rejected' | 'order_booked' | 'payment_success' | 'order_status_update' | 'service_status_update' | 'admin_new_partner' | 'admin_new_order';
  recipientId?: string;
  orderId?: string;
  appointmentId?: string;
  payload: any;
  adminEmails?: string[];
}

interface EmailTemplate {
  subject: string;
  html: string;
}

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

    const { type, recipientId, orderId, appointmentId, payload, adminEmails }: NotificationRequest = await req.json();

    console.log(`🔄 Processing notification type: ${type}`);

    const notifications: Array<{
      email: string;
      name: string;
      template: EmailTemplate;
      userId?: string;
    }> = [];

    // Get recipient details if recipientId provided
    let recipientProfile = null;
    if (recipientId) {
      const { data, error } = await supabaseAdmin
        .from("profiles")
        .select("email, full_name, business_name, role")
        .eq("id", recipientId)
        .single();

      if (error) {
        console.error("Recipient not found:", error);
        return new Response(JSON.stringify({ error: "Recipient not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      recipientProfile = data;
    }

    // Get order/appointment details if needed
    let orderDetails = null;
    let vendorProfile = null;
    let clientProfile = null;

    if (orderId) {
      const { data: order } = await supabaseAdmin
        .from("orders")
        .select(`
          *,
          order_items(*, products(*)),
          client:profiles!orders_client_id_fkey(email, full_name, business_name),
          retailer:profiles!orders_retailer_id_fkey(email, full_name, business_name)
        `)
        .eq("id", orderId)
        .single();

      orderDetails = order;
      clientProfile = order?.client;
      vendorProfile = order?.retailer;
    }

    if (appointmentId) {
      const { data: appointment } = await supabaseAdmin
        .from("appointments")
        .select(`
          *,
          service:services(*),
          client:profiles!appointments_client_id_fkey(email, full_name, business_name),
          vendor:profiles!appointments_vendor_id_fkey(email, full_name, business_name)
        `)
        .eq("id", appointmentId)
        .single();

      orderDetails = appointment;
      clientProfile = appointment?.client;
      vendorProfile = appointment?.vendor;
    }

    // Generate notifications based on type
    switch (type) {
      case 'welcome_user':
        if (recipientProfile) {
          notifications.push({
            email: recipientProfile.email,
            name: recipientProfile.full_name || 'User',
            userId: recipientId,
            template: generateWelcomeUserTemplate(recipientProfile, payload),
          });
        }
        break;

      case 'welcome_partner':
        if (recipientProfile) {
          notifications.push({
            email: recipientProfile.email,
            name: recipientProfile.full_name || recipientProfile.business_name || 'Partner',
            userId: recipientId,
            template: generateWelcomePartnerTemplate(recipientProfile, payload),
          });
        }
        break;

      case 'partner_approved':
        if (recipientProfile) {
          notifications.push({
            email: recipientProfile.email,
            name: recipientProfile.full_name || recipientProfile.business_name || 'Partner',
            userId: recipientId,
            template: generatePartnerApprovedTemplate(recipientProfile, payload),
          });
        }
        break;

      case 'partner_rejected':
        if (recipientProfile) {
          notifications.push({
            email: recipientProfile.email,
            name: recipientProfile.full_name || recipientProfile.business_name || 'Partner',
            userId: recipientId,
            template: generatePartnerRejectedTemplate(recipientProfile, payload),
          });
        }
        break;

      case 'admin_new_partner':
        if (adminEmails) {
          adminEmails.forEach(email => {
            notifications.push({
              email,
              name: 'Admin',
              template: generateAdminNewPartnerTemplate(recipientProfile, payload),
            });
          });
        }
        break;

      case 'order_booked':
        // Customer notification
        if (clientProfile) {
          notifications.push({
            email: clientProfile.email,
            name: clientProfile.full_name || 'Customer',
            userId: clientProfile.id,
            template: generateOrderBookedTemplate(orderDetails, 'customer', payload),
          });
        }
        
        // Vendor notification
        if (vendorProfile) {
          notifications.push({
            email: vendorProfile.email,
            name: vendorProfile.full_name || vendorProfile.business_name || 'Vendor',
            userId: vendorProfile.id,
            template: generateOrderBookedTemplate(orderDetails, 'vendor', payload),
          });
        }

        // Admin notification (optional)
        if (adminEmails) {
          adminEmails.forEach(email => {
            notifications.push({
              email,
              name: 'Admin',
              template: generateAdminNewOrderTemplate(orderDetails, payload),
            });
          });
        }
        break;

      case 'payment_success':
        // Customer receipt
        if (clientProfile) {
          notifications.push({
            email: clientProfile.email,
            name: clientProfile.full_name || 'Customer',
            userId: clientProfile.id,
            template: generatePaymentSuccessTemplate(orderDetails, 'customer', payload),
          });
        }
        
        // Vendor notification
        if (vendorProfile) {
          notifications.push({
            email: vendorProfile.email,
            name: vendorProfile.full_name || vendorProfile.business_name || 'Vendor',
            userId: vendorProfile.id,
            template: generatePaymentSuccessTemplate(orderDetails, 'vendor', payload),
          });
        }
        break;

      case 'order_status_update':
      case 'service_status_update':
        // Customer notification
        if (clientProfile) {
          notifications.push({
            email: clientProfile.email,
            name: clientProfile.full_name || 'Customer',
            userId: clientProfile.id,
            template: generateStatusUpdateTemplate(orderDetails, 'customer', payload),
          });
        }
        
        // Vendor notification
        if (vendorProfile) {
          notifications.push({
            email: vendorProfile.email,
            name: vendorProfile.full_name || vendorProfile.business_name || 'Vendor',
            userId: vendorProfile.id,
            template: generateStatusUpdateTemplate(orderDetails, 'vendor', payload),
          });
        }
        break;

      default:
        return new Response(JSON.stringify({ error: `Unknown notification type: ${type}` }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    // Send all notifications
    const results = [];
    for (const notification of notifications) {
      try {
        const { error } = await resend.emails.send({
          from: "Urembo Hub <noreply@urembo.co.ke>",
          to: notification.email,
          subject: notification.template.subject,
          html: notification.template.html,
        });

        if (error) {
          throw new Error(`Resend error: ${error.message}`);
        }

        // Log success
        await supabaseAdmin.from("notification_logs").insert({
          user_id: notification.userId || null,
          order_id: orderId || null,
          channel: 'email',
          type,
          payload: { email: notification.email, ...payload },
          sent_at: new Date().toISOString(),
        });

        results.push({ email: notification.email, status: 'sent' });
        console.log(`✅ Email sent to ${notification.email}`);

      } catch (error) {
        console.error(`❌ Failed to send email to ${notification.email}:`, error);
        
        // Log failure
        await supabaseAdmin.from("notification_logs").insert({
          user_id: notification.userId || null,
          order_id: orderId || null,
          channel: 'email',
          type,
          payload: { email: notification.email, ...payload },
          failed_at: new Date().toISOString(),
          error_message: error.message,
        });

        results.push({ email: notification.email, status: 'failed', error: error.message });
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      notifications_sent: results.filter(r => r.status === 'sent').length,
      notifications_failed: results.filter(r => r.status === 'failed').length,
      results 
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in comprehensive-notifications function:", error);
    return new Response(JSON.stringify({ error: "Internal server error", details: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// Template generators
function generateWelcomeUserTemplate(profile: any, payload: any): EmailTemplate {
  return {
    subject: "Welcome to Urembo Hub! 🎉",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0;">Welcome to Urembo Hub!</h1>
        </div>
        
        <h2>Hi ${profile.full_name || 'there'}!</h2>
        
        <p>Welcome to Urembo Hub, your premier destination for beauty and wellness services in Kenya. We're excited to have you join our community!</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Your Account Details</h3>
          <p><strong>Email:</strong> ${profile.email}</p>
          <p><strong>Account Type:</strong> ${profile.role || 'Client'}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.loginUrl || 'https://urembo.co.ke/auth'}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Login to Your Account
          </a>
        </div>
        
        <p>You can now:</p>
        <ul>
          <li>Browse and book beauty and wellness services</li>
          <li>Discover top-rated service providers</li>
          <li>Manage your appointments and orders</li>
          <li>Enjoy secure payments and escrow protection</li>
        </ul>
        
        <p>Need help? Contact our support team at support@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      </div>
    `,
  };
}

function generateWelcomePartnerTemplate(profile: any, payload: any): EmailTemplate {
  return {
    subject: "Welcome to Urembo Hub Partner Program! 🚀",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0;">Welcome Partner!</h1>
        </div>
        
        <h2>Hi ${profile.full_name || profile.business_name || 'there'}!</h2>
        
        <p>Thank you for joining Urembo Hub as a ${profile.role}! Your application has been received and is currently under review.</p>
        
        <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>⏳ Application Status: Under Review</h3>
          <p>Our team is reviewing your application. You'll receive an email notification once your account is approved.</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Your Business Details</h3>
          <p><strong>Business Name:</strong> ${profile.business_name || 'N/A'}</p>
          <p><strong>Email:</strong> ${profile.email}</p>
          <p><strong>Partner Type:</strong> ${profile.role}</p>
        </div>
        
        <p>Once approved, you'll be able to:</p>
        <ul>
          ${profile.role === 'vendor' ? '<li>Create and manage your service offerings</li>' : ''}
          ${profile.role === 'retailer' || profile.role === 'manufacturer' ? '<li>List and manage your products</li>' : ''}
          <li>Receive and manage customer orders</li>
          <li>Track your earnings and get automatic payouts</li>
          <li>Access detailed analytics and insights</li>
        </ul>
        
        <p>Questions? Contact our partner support team at partners@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Partnership Team</p>
        </div>
      </div>
    `,
  };
}

function generatePartnerApprovedTemplate(profile: any, payload: any): EmailTemplate {
  return {
    subject: "🎉 Your Urembo Hub Partner Account is Approved!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">Congratulations! 🎉</h1>
        </div>
        
        <h2>Hi ${profile.full_name || profile.business_name || 'Partner'}!</h2>
        
        <p>Great news! Your Urembo Hub partner account has been approved and is now active.</p>
        
        <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>✅ Account Status: Approved & Active</h3>
          <p>You can now start ${profile.role === 'vendor' ? 'offering your services' : 'listing your products'} on Urembo Hub!</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.dashboardUrl || 'https://urembo.co.ke/dashboard'}" style="background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Access Your Dashboard
          </a>
        </div>
        
        <h3>Next Steps:</h3>
        <ol>
          ${profile.role === 'vendor' ? '<li>Set up your service offerings and pricing</li>' : ''}
          ${profile.role === 'retailer' || profile.role === 'manufacturer' ? '<li>Add your products with detailed descriptions</li>' : ''}
          <li>Complete your business profile</li>
          <li>Configure your payment account for automatic payouts</li>
          <li>Start receiving orders from customers!</li>
        </ol>
        
        ${payload.notes ? `
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Admin Notes</h3>
          <p>${payload.notes}</p>
        </div>
        ` : ''}
        
        <p>Questions? Contact our partner support team at partners@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Partnership Team</p>
        </div>
      </div>
    `,
  };
}

function generatePartnerRejectedTemplate(profile: any, payload: any): EmailTemplate {
  return {
    subject: "Update on Your Urembo Hub Partner Application",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #dc2626; margin: 0;">Application Update</h1>
        </div>
        
        <h2>Hi ${profile.full_name || profile.business_name || 'there'}!</h2>
        
        <p>Thank you for your interest in joining Urembo Hub as a partner. After careful review, we're unable to approve your application at this time.</p>
        
        ${payload.rejection_reason ? `
        <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Reason for Rejection</h3>
          <p>${payload.rejection_reason}</p>
        </div>
        ` : ''}
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>What's Next?</h3>
          <p>You're welcome to reapply once you've addressed the concerns mentioned above. We'd love to have you as part of our partner network when you're ready.</p>
        </div>
        
        <p>If you have questions about this decision or need clarification, please contact our partnership team at partners@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Partnership Team</p>
        </div>
      </div>
    `,
  };
}

function generateAdminNewPartnerTemplate(profile: any, payload: any): EmailTemplate {
  return {
    subject: `🔔 New Partner Application: ${profile?.business_name || profile?.full_name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #2563eb;">New Partner Application</h1>
        
        <p>A new partner has signed up and requires approval.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Partner Details</h3>
          <p><strong>Name:</strong> ${profile?.full_name || 'N/A'}</p>
          <p><strong>Business Name:</strong> ${profile?.business_name || 'N/A'}</p>
          <p><strong>Email:</strong> ${profile?.email}</p>
          <p><strong>Partner Type:</strong> ${profile?.role}</p>
          <p><strong>Phone:</strong> ${profile?.business_phone || 'N/A'}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.adminUrl || 'https://urembo.co.ke/admin/business-verification'}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Review Application
          </a>
        </div>
        
        <p>Please review and approve/reject the application in the admin dashboard.</p>
      </div>
    `,
  };
}

function generateOrderBookedTemplate(orderDetails: any, recipientType: 'customer' | 'vendor', payload: any): EmailTemplate {
  const isCustomer = recipientType === 'customer';
  const isService = orderDetails?.service_id || orderDetails?.service;
  
  return {
    subject: isCustomer 
      ? `🎉 ${isService ? 'Service Appointment' : 'Order'} Confirmation - #${orderDetails?.order_number || orderDetails?.id}`
      : `📋 New ${isService ? 'Service Appointment' : 'Order'} Received - #${orderDetails?.order_number || orderDetails?.id}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0;">
            ${isCustomer ? 'Booking Confirmed!' : 'New Booking Received!'}
          </h1>
        </div>
        
        <h2>Hi ${isCustomer ? (orderDetails?.client?.full_name || 'Customer') : (orderDetails?.vendor?.business_name || orderDetails?.retailer?.business_name || 'Partner')}!</h2>
        
        <p>${isCustomer 
          ? `Your ${isService ? 'service appointment' : 'order'} has been confirmed and is being processed.`
          : `You have received a new ${isService ? 'service appointment' : 'order'} from a customer.`
        }</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>${isService ? 'Appointment' : 'Order'} Details</h3>
          <p><strong>${isService ? 'Appointment' : 'Order'} ID:</strong> ${orderDetails?.order_number || orderDetails?.id}</p>
          
          ${isService ? `
            <p><strong>Service:</strong> ${orderDetails?.service?.name || 'Service'}</p>
            <p><strong>Date & Time:</strong> ${orderDetails?.appointment_date ? new Date(orderDetails.appointment_date).toLocaleString() : 'To be scheduled'}</p>
            <p><strong>Duration:</strong> ${orderDetails?.duration_minutes || orderDetails?.service?.duration_minutes || 60} minutes</p>
          ` : `
            <p><strong>Items:</strong></p>
            <ul>
              ${orderDetails?.order_items?.map((item: any) => `
                <li>${item.product?.name || item.title} (Qty: ${item.quantity}) - ${item.currency} ${item.unit_price}</li>
              `).join('') || '<li>Order items not available</li>'}
            </ul>
          `}
          
          <p><strong>Total Amount:</strong> ${orderDetails?.currency || 'KSH'} ${orderDetails?.total_amount || orderDetails?.total_price || '0'}</p>
          <p><strong>Status:</strong> ${orderDetails?.status || 'Pending'}</p>
          
          ${!isCustomer ? `
            <p><strong>Customer:</strong> ${orderDetails?.client?.full_name || 'Customer'}</p>
            <p><strong>Customer Email:</strong> ${orderDetails?.client?.email || 'N/A'}</p>
          ` : ''}
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.dashboardUrl || (isCustomer ? 'https://urembo.co.ke/dashboard' : 'https://urembo.co.ke/dashboard')}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            ${isCustomer ? 'View Booking' : 'Manage Booking'}
          </a>
        </div>
        
        ${isCustomer ? `
          <p>Your payment is securely held in escrow and will be released to the service provider upon completion.</p>
        ` : `
          <p>Please ${isService ? 'prepare for the appointment' : 'process this order'} and update the status accordingly.</p>
        `}
        
        <p>Questions? Contact our support team at support@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      </div>
    `,
  };
}

function generatePaymentSuccessTemplate(orderDetails: any, recipientType: 'customer' | 'vendor', payload: any): EmailTemplate {
  const isCustomer = recipientType === 'customer';
  
  return {
    subject: isCustomer 
      ? `💳 Payment Received - Receipt for Order #${orderDetails?.order_number || orderDetails?.id}`
      : `💰 Payment Notification - Order #${orderDetails?.order_number || orderDetails?.id}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #16a34a; margin: 0;">
            ${isCustomer ? 'Payment Successful!' : 'Payment Received!'}
          </h1>
        </div>
        
        <h2>Hi ${isCustomer ? (orderDetails?.client?.full_name || 'Customer') : (orderDetails?.vendor?.business_name || orderDetails?.retailer?.business_name || 'Partner')}!</h2>
        
        <p>${isCustomer 
          ? 'Your payment has been successfully processed and is securely held in escrow.'
          : 'Payment has been received for your order and is being held in escrow until completion.'
        }</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Payment Details</h3>
          <p><strong>Order ID:</strong> ${orderDetails?.order_number || orderDetails?.id}</p>
          <p><strong>Amount Paid:</strong> ${payload.currency || orderDetails?.currency || 'KSH'} ${payload.amount || orderDetails?.total_amount || '0'}</p>
          <p><strong>Transaction ID:</strong> ${payload.transaction_id || 'N/A'}</p>
          <p><strong>Payment Method:</strong> ${payload.payment_method || 'Card'}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        ${isCustomer ? `
          <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>🔒 Escrow Protection</h3>
            <p>Your payment is safely held in escrow and will only be released to the service provider upon successful completion of your order.</p>
          </div>
        ` : `
          <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>💰 Escrow Information</h3>
            <p>The payment is held in escrow. Complete the service/order and it will be automatically released to your account within 48 hours of completion confirmation.</p>
          </div>
        `}
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.dashboardUrl || 'https://urembo.co.ke/dashboard'}" style="background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            View Order Details
          </a>
        </div>
        
        <p>Questions about your payment? Contact our support team at support@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      </div>
    `,
  };
}

function generateStatusUpdateTemplate(orderDetails: any, recipientType: 'customer' | 'vendor', payload: any): EmailTemplate {
  const isCustomer = recipientType === 'customer';
  const isService = orderDetails?.service_id || orderDetails?.service;
  
  return {
    subject: `📱 ${isService ? 'Appointment' : 'Order'} Status Update - #${orderDetails?.order_number || orderDetails?.id}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0;">Status Update</h1>
        </div>
        
        <h2>Hi ${isCustomer ? (orderDetails?.client?.full_name || 'Customer') : (orderDetails?.vendor?.business_name || orderDetails?.retailer?.business_name || 'Partner')}!</h2>
        
        <p>There's an update on your ${isService ? 'appointment' : 'order'}.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Update Details</h3>
          <p><strong>${isService ? 'Appointment' : 'Order'} ID:</strong> ${orderDetails?.order_number || orderDetails?.id}</p>
          <p><strong>New Status:</strong> <span style="color: #16a34a; font-weight: bold;">${payload.new_status || orderDetails?.status}</span></p>
          ${payload.old_status ? `<p><strong>Previous Status:</strong> ${payload.old_status}</p>` : ''}
          
          ${payload.notes ? `
            <div style="background: #e0f2fe; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <p><strong>Update Notes:</strong></p>
              <p>${payload.notes}</p>
            </div>
          ` : ''}
        </div>
        
        ${payload.new_status === 'completed' ? `
          <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>🎉 ${isService ? 'Service' : 'Order'} Completed!</h3>
            <p>${isCustomer 
              ? 'Please confirm if you\'re satisfied with the service. If no action is taken within 48 hours, payment will be automatically released.'
              : 'The customer will be notified to confirm completion. Payment will be released once confirmed or automatically after 48 hours.'
            }</p>
          </div>
        ` : ''}
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.dashboardUrl || 'https://urembo.co.ke/dashboard'}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            View Details
          </a>
        </div>
        
        <p>Questions? Contact our support team at support@urembo.co.ke</p>
        
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Best regards,<br>The Urembo Hub Team</p>
        </div>
      </div>
    `,
  };
}

function generateAdminNewOrderTemplate(orderDetails: any, payload: any): EmailTemplate {
  const isService = orderDetails?.service_id || orderDetails?.service;
  
  return {
    subject: `🔔 New ${isService ? 'Service Appointment' : 'Order'} Alert - #${orderDetails?.order_number || orderDetails?.id}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #2563eb;">New ${isService ? 'Service Appointment' : 'Order'} Alert</h1>
        
        <p>A new ${isService ? 'service appointment' : 'order'} has been placed on the platform.</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>${isService ? 'Appointment' : 'Order'} Summary</h3>
          <p><strong>ID:</strong> ${orderDetails?.order_number || orderDetails?.id}</p>
          <p><strong>Customer:</strong> ${orderDetails?.client?.full_name || 'N/A'}</p>
          <p><strong>${isService ? 'Service Provider' : 'Vendor'}:</strong> ${orderDetails?.vendor?.business_name || orderDetails?.retailer?.business_name || 'N/A'}</p>
          <p><strong>Amount:</strong> ${orderDetails?.currency || 'KSH'} ${orderDetails?.total_amount || '0'}</p>
          <p><strong>Status:</strong> ${orderDetails?.status || 'Pending'}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${payload.adminUrl || 'https://urembo.co.ke/admin'}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            View in Admin Panel
          </a>
        </div>
      </div>
    `,
  };
}