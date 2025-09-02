import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Utility function to get system currency
async function getSystemCurrency(supabase: any): Promise<string> {
  const { data, error } = await supabase
    .from("cms_settings")
    .select("setting_value")
    .eq("setting_key", "default_currency")
    .eq("is_active", true)
    .single();

  if (error || !data) {
    console.error("Failed to fetch system currency, defaulting to USD", error);
    return "USD"; // fallback
  }

  return data.setting_value;
}

// Email template for order confirmation
function generateOrderConfirmationEmail(orderData: any, customerName: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h1 style="color: #2563eb; margin: 0;">Order Confirmation</h1>
        <p style="margin: 10px 0 0 0; color: #666;">Thank you for your order!</p>
      </div>
      
      <p>Hi ${customerName},</p>
      <p>Your order has been successfully placed and is being processed.</p>
      
      <div style="background-color: #f0f9ff; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #2563eb;">
        <p style="margin: 0 0 10px 0;"><strong>Order ID:</strong> ${orderData.id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Total:</strong> ${orderData.currency} ${orderData.total_amount}</p>
        <p style="margin: 0;"><strong>Order Date:</strong> ${new Date(orderData.created_at).toLocaleDateString()}</p>
      </div>
      
      <p>We'll send you another email when your order ships. You can track your order status anytime.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://urembohub.com/orders/${orderData.id}" 
           style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Track Your Order
        </a>
      </div>
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      
      <p style="color: #666; font-size: 14px;">
        Best regards,<br>
        The Urembo Hub Team<br>
        <a href="mailto:support@urembohub.com" style="color: #2563eb;">support@urembohub.com</a>
      </p>
    </body>
    </html>
  `;
}

// Email template for vendor notification
function generateVendorNotificationEmail(orderData: any, vendorName: string, orderItems: any[]): string {
  const itemsList = orderItems.map(item => 
    `<li>${item.title} - Qty: ${item.quantity} - ${item.currency} ${item.unit_price}</li>`
  ).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Order Received</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #22c55e;">
        <h1 style="color: #22c55e; margin: 0;">New Order Received!</h1>
        <p style="margin: 10px 0 0 0; color: #666;">You have a new order to process</p>
      </div>
      
      <p>Hi ${vendorName},</p>
      <p>You have received a new order that requires your attention:</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0;"><strong>Order ID:</strong> ${orderData.id}</p>
        <p style="margin: 0 0 10px 0;"><strong>Customer:</strong> ${orderData.customer_email}</p>
        <p style="margin: 0 0 10px 0;"><strong>Total:</strong> ${orderData.currency} ${orderData.total_amount}</p>
        <p style="margin: 0;"><strong>Order Date:</strong> ${new Date(orderData.created_at).toLocaleDateString()}</p>
      </div>
      
      <div style="background-color: #fefefe; padding: 15px; border: 1px solid #e5e7eb; border-radius: 6px; margin: 20px 0;">
        <h3 style="margin: 0 0 10px 0; color: #374151;">Order Items:</h3>
        <ul style="margin: 0; padding-left: 20px;">
          ${itemsList}
        </ul>
      </div>
      
      <p>Please review the order details and process it as soon as possible. Quick response times help maintain customer satisfaction.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://urembohub.com/vendor/orders/${orderData.id}" 
           style="background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          View Order Details
        </a>
      </div>
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      
      <p style="color: #666; font-size: 14px;">
        Best regards,<br>
        The Urembo Hub Team<br>
        <a href="mailto:support@urembohub.com" style="color: #22c55e;">support@urembohub.com</a>
      </p>
    </body>
    </html>
  `;
}

// Send email notification
async function sendEmailNotification(to_email: string, to_name: string, subject: string, html_body: string, template_type: string): Promise<void> {
  try {
    console.log(`📧 Sending ${template_type} email to:`, { to_email, subject });

    const emailResponse = await resend.emails.send({
      from: 'Urembo Hub <noreply@urembohub.com>',
      to: [to_email],
      subject: subject,
      html: html_body,
    });
    
    if (emailResponse.error) {
      console.error(`❌ Email send error (${template_type}):`, emailResponse.error);
      throw new Error(emailResponse.error.message);
    }

    console.log(`✅ ${template_type} email sent successfully:`, emailResponse.data?.id);
  } catch (error) {
    console.error(`❌ Failed to send ${template_type} email:`, error);
    // Don't throw - we don't want email failures to break order creation
  }
}

interface CreateOrderRequest {
  user_id?: string;
  cart_items: Array<{
    type: 'product' | 'service';
    id: string;
    name: string;
    price: number;
    quantity?: number;
    vendor_id?: string;
    staff_id?: string;
    appointment_date?: string;
    duration_minutes?: number;
    currency: string;
  }>;
  customer_email: string;
  customer_phone?: string;
  shipping_address: {
    address: string;
    city: string;
  };
  notes?: string;
  currency: string;
  total_amount: number;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const orderRequest: CreateOrderRequest = await req.json();
    
    // 🔍 CURRENCY LOGGING: Order creation request received
    console.log('📥 ORDER REQUEST - Currency tracking:', {
      requestCurrency: orderRequest.currency,
      totalAmount: orderRequest.total_amount,
      cartItemsCount: orderRequest.cart_items.length,
      cartItemsCurrencies: orderRequest.cart_items.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        currency: item.currency
      })),
      timestamp: new Date().toISOString()
    });
    
    console.log('Received order creation request:', orderRequest);

    // Validate required fields
    if (!orderRequest.customer_email || !orderRequest.cart_items || orderRequest.cart_items.length === 0) {
      throw new Error('Missing required fields: customer_email, cart_items');
    }

    // Initialize Supabase client with service role key to bypass RLS
    const supabaseServiceClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          persistSession: false
        }
      }
    );

    // Get system currency if not provided in request
    const currency = orderRequest.currency || await getSystemCurrency(supabaseServiceClient);
    
    // 🔍 CURRENCY LOGGING: Currency resolution
    console.log('💰 CURRENCY RESOLUTION - Order creation:', {
      requestedCurrency: orderRequest.currency,
      resolvedCurrency: currency,
      currencySource: orderRequest.currency ? 'request' : 'system_default',
      totalAmount: orderRequest.total_amount,
      timestamp: new Date().toISOString()
    });

    // Create order in database using service role (bypasses RLS)
    const orderData = {
      user_id: orderRequest.user_id || null,
      total_amount: orderRequest.total_amount,
      currency: currency,
      customer_email: orderRequest.customer_email,
      customer_phone: orderRequest.customer_phone,
      shipping_address: orderRequest.shipping_address,
      notes: orderRequest.notes,
      status: 'pending'
    };

    // 🔍 CURRENCY LOGGING: Order data before database insert
    console.log('📊 ORDER DATA - Currency before insert:', {
      orderCurrency: orderData.currency,
      orderTotal: orderData.total_amount,
      orderId: 'pending_creation',
      timestamp: new Date().toISOString()
    });

    console.log('Creating order with data:', orderData);

    const { data: order, error: orderError } = await supabaseServiceClient
      .from('orders')
      .insert(orderData)
      .select()
      .single();

    if (orderError) {
      console.error('Order creation error:', orderError);
      throw new Error(`Failed to create order: ${orderError.message}`);
    }

    // 🔍 CURRENCY LOGGING: Order created successfully
    console.log('✅ ORDER CREATED - Currency verification:', {
      orderId: order.id,
      orderCurrency: order.currency,
      orderTotal: order.total_amount,
      requestCurrency: orderRequest.currency,
      resolvedCurrency: currency,
      currencyMatch: order.currency === currency,
      timestamp: new Date().toISOString()
    });

    console.log('Order created successfully:', order.id);

    // Process cart items and create order items/appointments
    const productItems = orderRequest.cart_items.filter(item => item.type === 'product');
    const serviceItems = orderRequest.cart_items.filter(item => item.type === 'service');

    // 🔍 CURRENCY LOGGING: Cart items processing
    console.log('🛒 CART ITEMS - Currency breakdown:', {
      productItemsCount: productItems.length,
      serviceItemsCount: serviceItems.length,
      productCurrencies: productItems.map(item => ({ id: item.id, currency: item.currency })),
      serviceCurrencies: serviceItems.map(item => ({ id: item.id, currency: item.currency })),
      orderCurrency: currency,
      timestamp: new Date().toISOString()
    });

    // Create order items for products
    if (productItems.length > 0) {
      const orderItems = productItems.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity || 1,
        unit_price: item.price,
        total_price: item.price * (item.quantity || 1),
        currency: currency,
        title: item.name,
        type: 'product'
      }));

      console.log('Creating order items:', orderItems);

      const { error: itemsError } = await supabaseServiceClient
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Order items creation error:', itemsError);
        throw new Error(`Failed to create order items: ${itemsError.message}`);
      }
    }

    // Create service appointments for services
    // if (serviceItems.length > 0) {
    //   const serviceAppointments = serviceItems.map(item => ({
        
    //     order_id: order.id,
    //     service_id: item.id,
    //     vendor_id: item.vendor_id,
    //     staff_id: item.staff_id,
    //     appointment_date: item.appointment_date,
    //     duration_minutes: item.duration_minutes || 60,
    //     service_price: item.price,
    //     currency: currency,
    //     status: 'pending',
    //     notes: orderRequest.notes
    //   }));

    //   console.log('Creating service appointments:', serviceAppointments);

    //   const { error: serviceError } = await supabaseServiceClient
    //     .from('service_appointments')
    //     .insert(serviceAppointments);

    //   if (serviceError) {
    //     console.error('Service appointments creation error:', serviceError);
    //     throw new Error(`Failed to create service appointments: ${serviceError.message}`);
    //   }
    // }

    if (serviceItems.length > 0) {
  const serviceAppointments = serviceItems.map(item => {
    if (!item.appointment_date) {
      console.error(`Missing appointment_date for service item:`, item);
      throw new Error(
        `Appointment date is required for service ${item.id} (vendor ${item.vendor_id})`
      );
    }

    return {
      order_id: order.id,
      service_id: item.id,
      vendor_id: item.vendor_id,
      staff_id: item.staff_id,
      appointment_date: item.appointment_date,
      duration_minutes: item.duration_minutes || 60,
      service_price: item.price,
      currency: currency,
      status: 'pending',
      notes: orderRequest.notes
    };
  });

  console.log('Creating service appointments:', serviceAppointments);

  const { error: serviceError } = await supabaseServiceClient
    .from('service_appointments')
    .insert(serviceAppointments);

  if (serviceError) {
    console.error('Service appointments creation error:', serviceError);
    throw new Error(`Failed to create service appointments: ${serviceError.message}`);
  }
}


    // 📧 SEND EMAIL NOTIFICATIONS
    console.log('📧 Starting email notification process...');
    
    // Extract customer name from email or use email
    const customerName = orderRequest.customer_email.split('@')[0];
    
    // Send customer confirmation email
    const customerEmailHtml = generateOrderConfirmationEmail(order, customerName);
    await sendEmailNotification(
      orderRequest.customer_email,
      customerName,
      `Order Confirmation #${order.id.slice(-8)}`,
      customerEmailHtml,
      'customer_confirmation'
    );

    // Send vendor notification emails
    if (productItems.length > 0) {
      // Get vendor emails for product items
      const productIds = productItems.map(item => item.id);
      const { data: products, error: productsError } = await supabaseServiceClient
        .from('products')
        .select('id, retailer_id, profiles!retailer_id(email, full_name, business_name)')
        .in('id', productIds);

      if (!productsError && products) {
        const vendorEmails = new Set();
        
        for (const product of products) {
          const vendorProfile = product.profiles;
          if (vendorProfile && vendorProfile.email && !vendorEmails.has(vendorProfile.email)) {
            vendorEmails.add(vendorProfile.email);
            
            const vendorName = vendorProfile.business_name || vendorProfile.full_name || vendorProfile.email;
            const vendorProducts = productItems.filter(item => 
              products.find(p => p.id === item.id && p.retailer_id === product.retailer_id)
            );
            
            const vendorEmailHtml = generateVendorNotificationEmail(order, vendorName, vendorProducts);
            await sendEmailNotification(
              vendorProfile.email,
              vendorName,
              `New Order Received #${order.id.slice(-8)}`,
              vendorEmailHtml,
              'vendor_notification'
            );
          }
        }
      }
    }

    // Send service vendor notification emails  
    if (serviceItems.length > 0) {
      const serviceIds = serviceItems.map(item => item.id);
      const { data: services, error: servicesError } = await supabaseServiceClient
        .from('services')
        .select('id, vendor_id, profiles!vendor_id(email, full_name, business_name)')
        .in('id', serviceIds);

      if (!servicesError && services) {
        const vendorEmails = new Set();
        
        for (const service of services) {
          const vendorProfile = service.profiles;
          if (vendorProfile && vendorProfile.email && !vendorEmails.has(vendorProfile.email)) {
            vendorEmails.add(vendorProfile.email);
            
            const vendorName = vendorProfile.business_name || vendorProfile.full_name || vendorProfile.email;
            const vendorServices = serviceItems.filter(item => 
              services.find(s => s.id === item.id && s.vendor_id === service.vendor_id)
            );
            
            const vendorEmailHtml = generateVendorNotificationEmail(order, vendorName, vendorServices);
            await sendEmailNotification(
              vendorProfile.email,
              vendorName,
              `New Service Booking #${order.id.slice(-8)}`,
              vendorEmailHtml,
              'service_vendor_notification'
            );
          }
        }
      }
    }

    console.log('✅ Email notifications completed');

    // Send comprehensive booking notifications
    try {
      await supabaseServiceClient.functions.invoke('comprehensive-notifications', {
        body: {
          type: 'order_booked',
          orderId: order.id,
          payload: {
            dashboardUrl: 'https://urembo.co.ke/dashboard'
          }
        }
      });
      console.log('📧 Comprehensive order booking notifications sent');
    } catch (notificationError) {
      console.error('Failed to send comprehensive order notifications:', notificationError);
      // Don't fail the order creation for notification errors
    }

    return new Response(
      JSON.stringify({
        success: true,
        order: order,
        message: 'Order created successfully'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Order creation error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});