import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MarkCompleteRequest {
  orderId: string;
  notes?: string;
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
    // Initialize Supabase client with service role for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Initialize client for user authentication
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

    const { orderId, notes }: MarkCompleteRequest = await req.json();

    console.log(`🔄 Processing mark complete for order ${orderId} by vendor ${user.id}`);

    // Verify the user is the vendor for this order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*, vendor_commission_settings!inner(*)")
      .eq("id", orderId)
      .eq("vendor_id", user.id)
      .single();

    if (orderError || !order) {
      return new Response(JSON.stringify({ error: "Order not found or unauthorized" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date().toISOString();
    const autoReleaseHours = order.vendor_commission_settings?.auto_release_hours || 48;
    const autoReleaseAt = new Date(Date.now() + autoReleaseHours * 60 * 60 * 1000).toISOString();

    // Update order status to completed_by_vendor
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        escrow_status: "completed_by_vendor",
        completed_at: now,
        auto_release_at: autoReleaseAt,
        notes: notes || null,
        updated_at: now,
      })
      .eq("id", orderId);

    if (updateError) {
      console.error("Error updating order:", updateError);
      return new Response(JSON.stringify({ error: "Failed to update order" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send completion notification to client
    const { error: notificationError } = await supabaseAdmin.functions.invoke("send-notification", {
      body: {
        userId: order.client_id,
        orderId: orderId,
        channel: "email",
        type: "service_complete",
        payload: {
          orderId,
          vendorName: user.user_metadata?.full_name || "Vendor",
          serviceName: order.service_name || "Service",
          notes: notes,
          confirmationUrl: `${req.headers.get("origin")}/orders/${orderId}/confirm`,
          autoReleaseHours,
        },
      },
    });

    if (notificationError) {
      console.error("Error sending notification:", notificationError);
    }

    console.log(`✅ Order ${orderId} marked as completed by vendor`);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Service marked as complete",
      autoReleaseAt,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in mark-complete function:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});