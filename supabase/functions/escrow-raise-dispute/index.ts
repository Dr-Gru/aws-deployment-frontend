import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RaiseDisputeRequest {
  orderId: string;
  reason: string;
  evidence?: any;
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

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Get authenticated user
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { orderId, reason, evidence }: RaiseDisputeRequest = await req.json();

    console.log(`🔄 Processing dispute for order ${orderId} by client ${user.id}`);

    // Verify the order exists and user is the client
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("client_id", user.id)
      .single();

    if (orderError || !order) {
      return new Response(JSON.stringify({ error: "Order not found or unauthorized" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if order is in a state where disputes can be raised
    if (!["completed_by_vendor", "in_progress"].includes(order.escrow_status)) {
      return new Response(JSON.stringify({ error: "Order is not in a state where disputes can be raised" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date().toISOString();

    // Update order status to disputed
    const { error: updateOrderError } = await supabaseAdmin
      .from("orders")
      .update({
        escrow_status: "disputed",
        disputed_at: now,
        updated_at: now,
      })
      .eq("id", orderId);

    if (updateOrderError) {
      console.error("Error updating order:", updateOrderError);
      return new Response(JSON.stringify({ error: "Failed to update order status" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create dispute record
    const { data: dispute, error: disputeError } = await supabaseAdmin
      .from("order_disputes")
      .insert({
        order_id: orderId,
        client_id: user.id,
        vendor_id: order.vendor_id,
        reason,
        evidence: evidence || {},
        status: "open",
      })
      .select()
      .single();

    if (disputeError) {
      console.error("Error creating dispute:", disputeError);
      return new Response(JSON.stringify({ error: "Failed to create dispute" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Notify support staff and vendor
    const notifications = [
      {
        userId: order.vendor_id,
        channel: "email",
        type: "dispute_open",
        payload: {
          orderId,
          disputeId: dispute.id,
          reason,
          clientName: user.user_metadata?.full_name || "Client",
        },
      }
    ];

    // Get admin/support users to notify
    const { data: adminUsers } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("role", "admin");

    if (adminUsers) {
      adminUsers.forEach(admin => {
        notifications.push({
          userId: admin.id,
          channel: "email",
          type: "dispute_open",
          payload: {
            orderId,
            disputeId: dispute.id,
            reason,
            isAdminNotification: true,
          },
        });
      });
    }

    // Send notifications
    for (const notification of notifications) {
      await supabaseAdmin.functions.invoke("send-notification", {
        body: notification,
      });
    }

    console.log(`✅ Dispute created for order ${orderId}: ${dispute.id}`);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Dispute raised successfully",
      disputeId: dispute.id,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in raise-dispute function:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});