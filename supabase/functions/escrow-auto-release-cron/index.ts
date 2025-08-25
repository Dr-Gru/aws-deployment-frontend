import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    console.log("🔄 Running auto-release escrow cron job");

    const now = new Date().toISOString();

    // Find orders that need auto-release (48+ hours after completion with no client confirmation)
    const { data: ordersToRelease, error: queryError } = await supabaseAdmin
      .from("orders")
      .select(`
        *,
        vendor_commission_settings!inner(commission_rate)
      `)
      .eq("escrow_status", "completed_by_vendor")
      .not("auto_release_at", "is", null)
      .lte("auto_release_at", now);

    if (queryError) {
      console.error("Error querying orders for auto-release:", queryError);
      return new Response(JSON.stringify({ error: "Query failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Found ${ordersToRelease?.length || 0} orders for auto-release`);

    if (!ordersToRelease || ordersToRelease.length === 0) {
      return new Response(JSON.stringify({ 
        message: "No orders found for auto-release",
        processed: 0,
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find orders that need 24-hour reminder (24 hours before auto-release)
    const reminderTime = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { data: ordersNeedingReminder } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("escrow_status", "completed_by_vendor")
      .not("auto_release_at", "is", null)
      .lte("auto_release_at", reminderTime)
      .gt("auto_release_at", now);

    // Send reminders
    if (ordersNeedingReminder && ordersNeedingReminder.length > 0) {
      console.log(`Sending reminders for ${ordersNeedingReminder.length} orders`);
      
      for (const order of ordersNeedingReminder) {
        await supabaseAdmin.functions.invoke("send-notification", {
          body: {
            userId: order.client_id,
            orderId: order.id,
            channel: "email",
            type: "auto_release_reminder",
            payload: {
              orderId: order.id,
              confirmationUrl: `${Deno.env.get("SITE_URL") || "https://platform.com"}/orders/${order.id}/confirm`,
            },
          },
        });
      }
    }

    // Process auto-releases
    const results = [];
    
    for (const order of ordersToRelease) {
      try {
        const commissionRate = order.vendor_commission_settings?.commission_rate || 10;
        const commissionAmount = (order.total_amount * commissionRate) / 100;
        const payoutAmount = order.total_amount - commissionAmount;

        console.log(`Processing auto-release for order ${order.id}, payout: ${payoutAmount}`);

        // Trigger escrow release
        const { data: releaseResult, error: releaseError } = await supabaseAdmin.functions.invoke("escrow-release", {
          body: { 
            orderId: order.id, 
            payoutAmount, 
            commissionAmount,
            isAutoRelease: true,
          },
        });

        if (releaseError) {
          console.error(`Failed to auto-release order ${order.id}:`, releaseError);
          results.push({
            orderId: order.id,
            status: "failed",
            error: releaseError.message,
          });
        } else {
          console.log(`✅ Auto-released order ${order.id}`);
          results.push({
            orderId: order.id,
            status: "success",
            payoutAmount,
          });
        }

      } catch (error) {
        console.error(`Error processing order ${order.id}:`, error);
        results.push({
          orderId: order.id,
          status: "failed",
          error: error.message,
        });
      }
    }

    const successCount = results.filter(r => r.status === "success").length;
    const failureCount = results.filter(r => r.status === "failed").length;

    console.log(`🏁 Cron job completed: ${successCount} successful, ${failureCount} failed`);

    return new Response(JSON.stringify({ 
      message: "Auto-release cron job completed",
      processed: ordersToRelease.length,
      successful: successCount,
      failed: failureCount,
      results,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in auto-release cron job:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});