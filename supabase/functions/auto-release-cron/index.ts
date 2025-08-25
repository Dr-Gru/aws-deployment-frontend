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

  console.log("🕐 Starting auto-release cron job");

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const now = new Date().toISOString();

    // Find orders that need auto-release (completed by vendor and past auto_release_at time)
    const { data: ordersToRelease, error: ordersError } = await supabaseAdmin
      .from("orders")
      .select(`
        *,
        vendor_commission_settings!inner(*)
      `)
      .eq("escrow_status", "completed_by_vendor")
      .lt("auto_release_at", now);

    if (ordersError) {
      console.error("❌ Error fetching orders for auto-release:", ordersError);
      throw ordersError;
    }

    console.log(`📋 Found ${ordersToRelease?.length || 0} orders for auto-release`);

    // Find orders that need 24-hour reminder (auto-release in 24 hours)
    const reminderTime = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { data: ordersForReminder, error: reminderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("escrow_status", "completed_by_vendor")
      .gte("auto_release_at", now)
      .lt("auto_release_at", reminderTime);

    if (reminderError) {
      console.error("❌ Error fetching orders for reminder:", reminderError);
    } else {
      console.log(`📧 Found ${ordersForReminder?.length || 0} orders needing reminder`);
      
      // Send reminder notifications
      for (const order of ordersForReminder || []) {
        try {
          await supabaseAdmin.functions.invoke("send-notification", {
            body: {
              userId: order.client_id,
              orderId: order.id,
              channel: "email",
              type: "service_completion_reminder",
              payload: {
                orderId: order.id,
                serviceName: order.service_name || "Service",
                hoursRemaining: 24,
                confirmationUrl: `${req.headers.get("origin")}/orders/${order.id}/confirm`,
              },
            },
          });
        } catch (error) {
          console.error(`❌ Failed to send reminder for order ${order.id}:`, error);
        }
      }
    }

    let processedCount = 0;
    let successCount = 0;
    let failedCount = 0;

    // Process auto-releases
    for (const order of ordersToRelease || []) {
      processedCount++;
      
      try {
        console.log(`🔄 Auto-releasing order ${order.id}`);

        const commissionRate = order.vendor_commission_settings?.commission_rate || 10;
        const commissionAmount = (order.total_amount * commissionRate) / 100;
        const payoutAmount = order.total_amount - commissionAmount;

        // Release the escrow
        const { error: releaseError } = await supabaseAdmin.functions.invoke("escrow-release", {
          body: {
            orderId: order.id,
            releaseAmount: payoutAmount,
            commissionAmount,
            reason: "Auto-release after completion timeout"
          }
        });

        if (releaseError) {
          throw releaseError;
        }

        successCount++;
        console.log(`✅ Successfully auto-released order ${order.id}`);

      } catch (error) {
        failedCount++;
        console.error(`❌ Failed to auto-release order ${order.id}:`, error);
      }
    }

    const summary = {
      timestamp: now,
      ordersProcessed: processedCount,
      successful: successCount,
      failed: failedCount,
      remindersSet: ordersForReminder?.length || 0,
    };

    console.log("📊 Auto-release cron job completed:", summary);

    return new Response(JSON.stringify({
      success: true,
      summary
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("💥 Error in auto-release cron job:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});