import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { crypto } from "https://deno.land/std@0.190.0/crypto/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-paystack-signature",
};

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

    // Verify Paystack signature
    const paystackSignature = req.headers.get("x-paystack-signature");
    const body = await req.text();
    
    if (!paystackSignature) {
      console.error("Missing Paystack signature");
      return new Response(JSON.stringify({ error: "Missing signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify webhook signature
    const secretKey = Deno.env.get("PAYSTACK_SECRET_KEY");
    if (!secretKey) {
      console.error("Missing Paystack secret key");
      return new Response(JSON.stringify({ error: "Configuration error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const expectedSignature = await crypto.subtle.digest(
      "SHA-512",
      new TextEncoder().encode(secretKey + body)
    );
    const expectedHex = Array.from(new Uint8Array(expectedSignature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (paystackSignature !== expectedHex) {
      console.error("Invalid Paystack signature");
      return new Response(JSON.stringify({ error: "Invalid signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const webhookData = JSON.parse(body);
    console.log("📥 Paystack webhook received:", {
      event: webhookData.event,
      reference: webhookData.data?.reference,
    });

    // Handle charge.success event
    if (webhookData.event === "charge.success") {
      const chargeData = webhookData.data;
      const reference = chargeData.reference;
      const amount = chargeData.amount / 100; // Convert from kobo to naira/shillings
      const currency = chargeData.currency;
      const transactionId = chargeData.id;

      console.log("💳 Processing successful payment:", {
        reference,
        amount,
        currency,
        transactionId,
      });

      // Find the order/payment by reference
      let orderId = null;
      let appointmentId = null;
      let orderDetails = null;

      // Check if it's an order payment
      const { data: payment } = await supabaseAdmin
        .from("payments")
        .select(`
          *,
          order:orders(
            *,
            client:profiles!orders_client_id_fkey(id, email, full_name, business_name),
            retailer:profiles!orders_retailer_id_fkey(id, email, full_name, business_name)
          )
        `)
        .eq("provider_transaction_id", reference)
        .single();

      if (payment) {
        orderId = payment.order_id;
        orderDetails = payment.order;
        
        // Update payment status
        await supabaseAdmin
          .from("payments")
          .update({ 
            status: "completed",
            provider_response: chargeData,
            updated_at: new Date().toISOString(),
          })
          .eq("id", payment.id);

        // Update order status
        await supabaseAdmin
          .from("orders")
          .update({ 
            status: "paid",
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);

        console.log("✅ Order payment processed:", orderId);
      }

      // Check if it's an appointment payment
      if (!payment) {
        const { data: appointment } = await supabaseAdmin
          .from("appointments")
          .select(`
            *,
            client:profiles!appointments_client_id_fkey(id, email, full_name, business_name),
            vendor:profiles!appointments_vendor_id_fkey(id, email, full_name, business_name),
            service:services(name, description)
          `)
          .eq("escrow_status", "pending")
          .order("created_at", { ascending: false })
          .limit(1);

        if (appointment && appointment.length > 0) {
          appointmentId = appointment[0].id;
          orderDetails = appointment[0];
          
          // Update appointment escrow status
          await supabaseAdmin
            .from("appointments")
            .update({ 
              escrow_status: "paid",
              updated_at: new Date().toISOString(),
            })
            .eq("id", appointmentId);

          console.log("✅ Appointment payment processed:", appointmentId);
        }
      }

      if (orderDetails) {
        // Send payment success notifications
        try {
          await supabaseAdmin.functions.invoke("comprehensive-notifications", {
            body: {
              type: "payment_success",
              orderId: orderId,
              appointmentId: appointmentId,
              payload: {
                amount: amount,
                currency: currency,
                transaction_id: transactionId,
                payment_method: chargeData.channel || "Card",
                dashboardUrl: "https://urembo.co.ke/dashboard",
              },
            },
          });

          console.log("📧 Payment success notifications sent");
        } catch (notificationError) {
          console.error("Failed to send payment notifications:", notificationError);
          // Don't fail the webhook for notification errors
        }

        // Create escrow transaction
        if (orderId || appointmentId) {
          try {
            const clientId = orderDetails.client?.id || orderDetails.client_id;
            const providerId = orderDetails.retailer?.id || orderDetails.vendor?.id || orderDetails.vendor_id;

            await supabaseAdmin.from("escrow_transactions").insert({
              order_id: orderId,
              appointment_id: appointmentId,
              client_id: clientId,
              provider_id: providerId,
              amount: amount,
              currency: currency,
              status: "held",
              provider_type: orderId ? "retailer" : "vendor",
              commission_rate: 10.0, // Default 10%
              commission_amount: amount * 0.1,
              paystack_transaction_id: transactionId,
            });

            console.log("🔒 Escrow transaction created");
          } catch (escrowError) {
            console.error("Failed to create escrow transaction:", escrowError);
          }
        }
      } else {
        console.warn("⚠️ No matching order/appointment found for payment reference:", reference);
      }
    }

    // Handle other webhook events as needed
    else if (webhookData.event === "transfer.success") {
      console.log("💸 Transfer successful:", webhookData.data);
      // Handle successful transfers/payouts
    }
    
    else if (webhookData.event === "transfer.failed") {
      console.log("❌ Transfer failed:", webhookData.data);
      // Handle failed transfers/payouts
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Webhook processed successfully" 
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error processing Paystack webhook:", error);
    return new Response(JSON.stringify({ 
      error: "Webhook processing failed", 
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});