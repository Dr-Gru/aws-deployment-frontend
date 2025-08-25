import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReleaseEscrowRequest {
  orderId: string;
  payoutAmount: number;
  commissionAmount: number;
  isAutoRelease?: boolean;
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

    const { orderId, payoutAmount, commissionAmount, isAutoRelease }: ReleaseEscrowRequest = await req.json();

    console.log(`🔄 Processing escrow release for order ${orderId}, amount: ${payoutAmount}`);

    // Get order details
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      return new Response(JSON.stringify({ error: "Order not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate order state
    const validStates = isAutoRelease 
      ? ["completed_by_vendor"] 
      : ["confirmed_by_client", "completed_by_vendor"];
    
    if (!validStates.includes(order.escrow_status)) {
      return new Response(JSON.stringify({ error: "Order is not in a valid state for escrow release" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date().toISOString();

    // Get vendor's Paystack subaccount details
    const { data: vendorProfile } = await supabaseAdmin
      .from("profiles")
      .select("payment_account_details")
      .eq("id", order.vendor_id)
      .single();

    let paystackTransactionId: string | null = null;
    let paystackResponse: any = {};

    // Process Paystack transfer
    if (vendorProfile?.payment_account_details?.paystack_subaccount_code) {
      try {
        const paystackResponse = await fetch("https://api.paystack.co/transfer", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            source: "balance",
            amount: Math.round(payoutAmount * 100), // Convert to kobo
            recipient: vendorProfile.payment_account_details.paystack_subaccount_code,
            reason: `Payout for order ${orderId}`,
            reference: `payout_${orderId}_${Date.now()}`,
          }),
        });

        const paystackData = await paystackResponse.json();
        
        if (paystackData.status) {
          paystackTransactionId = paystackData.data.transfer_code;
          paystackResponse = paystackData.data;
          console.log(`✅ Paystack transfer initiated: ${paystackTransactionId}`);
        } else {
          console.error("Paystack transfer failed:", paystackData);
          throw new Error(paystackData.message || "Paystack transfer failed");
        }
      } catch (error) {
        console.error("Error processing Paystack transfer:", error);
        // Continue with database updates even if Paystack fails
      }
    }

    // Create payout record
    const { data: payout, error: payoutError } = await supabaseAdmin
      .from("payouts")
      .insert({
        order_id: orderId,
        vendor_id: order.vendor_id,
        amount: payoutAmount,
        commission: commissionAmount,
        status: paystackTransactionId ? "processing" : "pending",
        paystack_transaction_id: paystackTransactionId,
        paystack_response: paystackResponse,
        released_at: now,
      })
      .select()
      .single();

    if (payoutError) {
      console.error("Error creating payout record:", payoutError);
      return new Response(JSON.stringify({ error: "Failed to create payout record" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update order status
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        escrow_status: "paid_out",
        updated_at: now,
      })
      .eq("id", orderId);

    if (updateError) {
      console.error("Error updating order:", updateError);
    }

    // Record commission
    await supabaseAdmin
      .from("commissions")
      .insert({
        source: "order",
        source_id: orderId,
        rate: (commissionAmount / order.total_amount) * 100,
        amount: commissionAmount,
        currency: order.currency || "KSH",
      });

    // Send notifications
    const notifications = [
      {
        userId: order.vendor_id,
        orderId,
        channel: "email",
        type: "payout_release",
        payload: {
          orderId,
          payoutAmount,
          paystackTransactionId,
          isAutoRelease,
          payoutId: payout.id,
        },
      },
      {
        userId: order.client_id,
        orderId,
        channel: "email", 
        type: "payout_release",
        payload: {
          orderId,
          isClientNotification: true,
          isAutoRelease,
        },
      },
    ];

    for (const notification of notifications) {
      await supabaseAdmin.functions.invoke("send-notification", {
        body: notification,
      });
    }

    console.log(`✅ Escrow released for order ${orderId}, payout: ${payout.id}`);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Escrow released successfully",
      payoutId: payout.id,
      paystackTransactionId,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in escrow-release function:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});