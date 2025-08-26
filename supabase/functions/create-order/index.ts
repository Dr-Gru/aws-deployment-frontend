import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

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
    if (serviceItems.length > 0) {
      const serviceAppointments = serviceItems.map(item => ({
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
      }));

      console.log('Creating service appointments:', serviceAppointments);

      const { error: serviceError } = await supabaseServiceClient
        .from('service_appointments')
        .insert(serviceAppointments);

      if (serviceError) {
        console.error('Service appointments creation error:', serviceError);
        throw new Error(`Failed to create service appointments: ${serviceError.message}`);
      }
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