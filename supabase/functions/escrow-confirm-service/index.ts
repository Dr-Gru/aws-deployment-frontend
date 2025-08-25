import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConfirmServiceRequest {
  orderId: string;
  token?: string; // For email confirmation links
  rating?: number;
  review?: string;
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

    const { orderId, token, rating, review }: ConfirmServiceRequest = await req.json();

    console.log(`🔄 Processing service confirmation for order ${orderId}`);

    let clientId: string | null = null;

    // Handle token-based confirmation (from email links)
    if (token) {
      // Decode and verify token (simplified - in production, use proper JWT)
      try {
        const decoded = JSON.parse(atob(token));
        if (decoded.orderId === orderId && decoded.exp > Date.now()) {
          clientId = decoded.clientId;
        } else {
          throw new Error("Invalid or expired token");
        }
      } catch {
        return new Response(JSON.stringify({ error: "Invalid confirmation token" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      // Handle authenticated user confirmation
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) {
        return new Response(JSON.stringify({ error: "Authorization required" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

      if (authError || !user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      clientId = user.id;
    }

    // Get order details
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select(`
        *,
        vendor_commission_settings!inner(commission_rate)
      `)
      .eq("id", orderId)
      .eq("client_id", clientId)
      .eq("escrow_status", "completed_by_vendor")
      .single();

    if (orderError || !order) {
      return new Response(JSON.stringify({ error: "Order not found, unauthorized, or not ready for confirmation" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date().toISOString();
    const commissionRate = order.vendor_commission_settings?.commission_rate || 10;
    const commissionAmount = (order.total_amount * commissionRate) / 100;
    const payoutAmount = order.total_amount - commissionAmount;

    // Start transaction
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        escrow_status: "confirmed_by_client",
        confirmed_at: now,
        updated_at: now,
      })
      .eq("id", orderId);

    if (updateError) {
      console.error("Error updating order:", updateError);
      return new Response(JSON.stringify({ error: "Failed to confirm service" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Add review if provided
    if (rating && order.service_id) {
      await supabaseAdmin
        .from("service_reviews")
        .insert({
          appointment_id: orderId,
          client_id: clientId,
          vendor_id: order.vendor_id,
          service_id: order.service_id,
          rating,
          review_text: review,
        });
    }

    // Trigger escrow release
    const { error: releaseError } = await supabaseAdmin.functions.invoke("escrow-release", {
      body: { orderId, payoutAmount, commissionAmount },
    });

    if (releaseError) {
      console.error("Error releasing escrow:", releaseError);
    }

    console.log(`✅ Service confirmed for order ${orderId}, escrow release initiated`);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Service confirmed successfully",
      payoutAmount,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in confirm-service function:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});