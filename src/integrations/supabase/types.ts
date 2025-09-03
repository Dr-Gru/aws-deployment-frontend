export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      admin_currency_settings: {
        Row: {
          created_at: string
          currency_code: string
          currency_name: string
          currency_symbol: string
          exchange_rate: number | null
          id: string
          is_active: boolean
          is_default: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string
          currency_code: string
          currency_name: string
          currency_symbol: string
          exchange_rate?: number | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          currency_code?: string
          currency_name?: string
          currency_symbol?: string
          exchange_rate?: number | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      admin_sessions: {
        Row: {
          device_fingerprint: string | null
          id: string
          ip_address: unknown | null
          is_active: boolean
          last_activity: string
          location_data: Json | null
          login_at: string
          logout_at: string | null
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          device_fingerprint?: string | null
          id?: string
          ip_address?: unknown | null
          is_active?: boolean
          last_activity?: string
          location_data?: Json | null
          login_at?: string
          logout_at?: string | null
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          device_fingerprint?: string | null
          id?: string
          ip_address?: unknown | null
          is_active?: boolean
          last_activity?: string
          location_data?: Json | null
          login_at?: string
          logout_at?: string | null
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          appointment_date: string
          auto_release_at: string | null
          client_id: string
          commission_amount: number | null
          commission_rate: number | null
          completion_confirmed_at: string | null
          created_at: string
          currency: string
          duration_minutes: number
          end_time: string | null
          escrow_amount: number | null
          escrow_status: string | null
          id: string
          notes: string | null
          price: number | null
          service_id: string
          staff_id: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["booking_status"]
          status_enhanced:
            | Database["public"]["Enums"]["appointment_status_enhanced"]
            | null
          total_amount: number
          updated_at: string
          vendor_id: string
        }
        Insert: {
          appointment_date: string
          auto_release_at?: string | null
          client_id: string
          commission_amount?: number | null
          commission_rate?: number | null
          completion_confirmed_at?: string | null
          created_at?: string
          currency?: string
          duration_minutes: number
          end_time?: string | null
          escrow_amount?: number | null
          escrow_status?: string | null
          id?: string
          notes?: string | null
          price?: number | null
          service_id: string
          staff_id?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          status_enhanced?:
            | Database["public"]["Enums"]["appointment_status_enhanced"]
            | null
          total_amount: number
          updated_at?: string
          vendor_id: string
        }
        Update: {
          appointment_date?: string
          auto_release_at?: string | null
          client_id?: string
          commission_amount?: number | null
          commission_rate?: number | null
          completion_confirmed_at?: string | null
          created_at?: string
          currency?: string
          duration_minutes?: number
          end_time?: string | null
          escrow_amount?: number | null
          escrow_status?: string | null
          id?: string
          notes?: string | null
          price?: number | null
          service_id?: string
          staff_id?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          status_enhanced?:
            | Database["public"]["Enums"]["appointment_status_enhanced"]
            | null
          total_amount?: number
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_slots: {
        Row: {
          booking_id: string | null
          created_at: string
          end_time: string
          id: string
          is_blocked: boolean
          staff_id: string | null
          start_time: string
          updated_at: string
          vendor_id: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string
          end_time: string
          id?: string
          is_blocked?: boolean
          staff_id?: string | null
          start_time: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          end_time?: string
          id?: string
          is_blocked?: boolean
          staff_id?: string | null
          start_time?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_slots_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_slots_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_order_items: {
        Row: {
          created_at: string
          discount_percentage: number | null
          id: string
          order_id: string
          product_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          discount_percentage?: number | null
          id?: string
          order_id: string
          product_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          discount_percentage?: number | null
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_b2b_order_items_order_id"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "b2b_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      b2b_orders: {
        Row: {
          created_at: string
          currency: string
          discount_amount: number | null
          expected_delivery_date: string | null
          id: string
          manufacturer_id: string
          notes: string | null
          order_number: string
          payment_terms: string | null
          retailer_id: string
          shipping_cost: number | null
          status: Database["public"]["Enums"]["order_status"]
          total_amount: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          discount_amount?: number | null
          expected_delivery_date?: string | null
          id?: string
          manufacturer_id: string
          notes?: string | null
          order_number: string
          payment_terms?: string | null
          retailer_id: string
          shipping_cost?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          total_amount: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          discount_amount?: number | null
          expected_delivery_date?: string | null
          id?: string
          manufacturer_id?: string
          notes?: string | null
          order_number?: string
          payment_terms?: string | null
          retailer_id?: string
          shipping_cost?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      cms_banners: {
        Row: {
          created_at: string
          cta_link: string | null
          cta_link_2: string | null
          cta_text: string | null
          cta_text_2: string | null
          id: string
          image_url: string
          is_active: boolean
          mobile_image_url: string | null
          position: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          cta_link?: string | null
          cta_link_2?: string | null
          cta_text?: string | null
          cta_text_2?: string | null
          id?: string
          image_url: string
          is_active?: boolean
          mobile_image_url?: string | null
          position?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_link?: string | null
          cta_link_2?: string | null
          cta_text?: string | null
          cta_text_2?: string | null
          id?: string
          image_url?: string
          is_active?: boolean
          mobile_image_url?: string | null
          position?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_categories: {
        Row: {
          category_id: string | null
          category_type: string
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          position: number
          product_category_id: string | null
          product_subcategory_id: string | null
          provider_count: number
          subcategory_id: string | null
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          category_type: string
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          position?: number
          product_category_id?: string | null
          product_subcategory_id?: string | null
          provider_count?: number
          subcategory_id?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          category_type?: string
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          position?: number
          product_category_id?: string | null
          product_subcategory_id?: string | null
          provider_count?: number
          subcategory_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cms_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cms_categories_product_category_id_fkey"
            columns: ["product_category_id"]
            isOneToOne: false
            referencedRelation: "product_categories_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cms_categories_product_subcategory_id_fkey"
            columns: ["product_subcategory_id"]
            isOneToOne: false
            referencedRelation: "product_categories_new"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cms_categories_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_category_banners: {
        Row: {
          category_slug: string
          created_at: string
          cta_text: string | null
          cta_url: string | null
          id: string
          image_url: string
          is_active: boolean
          mobile_image_url: string | null
          position: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category_slug: string
          created_at?: string
          cta_text?: string | null
          cta_url?: string | null
          id?: string
          image_url: string
          is_active?: boolean
          mobile_image_url?: string | null
          position?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category_slug?: string
          created_at?: string
          cta_text?: string | null
          cta_url?: string | null
          id?: string
          image_url?: string
          is_active?: boolean
          mobile_image_url?: string | null
          position?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_featured_items: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          item_id: string
          item_type: string
          position: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          item_id: string
          item_type: string
          position?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          item_id?: string
          item_type?: string
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      cms_footer_content: {
        Row: {
          content: Json
          created_at: string
          id: string
          is_active: boolean
          position: number
          section_key: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          position?: number
          section_key: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          position?: number
          section_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_page_banners: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          mobile_image_url: string | null
          page_route: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          mobile_image_url?: string | null
          page_route: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          mobile_image_url?: string | null
          page_route?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          content: string | null
          content_type: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          pdf_url: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          content_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          pdf_url?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          content_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          pdf_url?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_partner_sections: {
        Row: {
          background_image: string | null
          created_at: string
          cta1_link: string | null
          cta1_text: string | null
          cta2_link: string | null
          cta2_text: string | null
          id: string
          is_active: boolean
          position: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          background_image?: string | null
          created_at?: string
          cta1_link?: string | null
          cta1_text?: string | null
          cta2_link?: string | null
          cta2_text?: string | null
          id?: string
          is_active?: boolean
          position?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          background_image?: string | null
          created_at?: string
          cta1_link?: string | null
          cta1_text?: string | null
          cta2_link?: string | null
          cta2_text?: string | null
          id?: string
          is_active?: boolean
          position?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_popups: {
        Row: {
          content: string
          created_at: string
          end_date: string | null
          id: string
          is_active: boolean
          max_displays_per_session: number | null
          popup_type: string
          start_date: string | null
          target_pages: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          max_displays_per_session?: number | null
          popup_type: string
          start_date?: string | null
          target_pages?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          max_displays_per_session?: number | null
          popup_type?: string
          start_date?: string | null
          target_pages?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_promotional_cards: {
        Row: {
          background_color: string | null
          created_at: string
          cta_link: string | null
          cta_text: string | null
          description: string | null
          id: string
          image_url: string
          is_active: boolean
          position: number
          subtitle: string | null
          text_color: string | null
          title: string
          updated_at: string
        }
        Insert: {
          background_color?: string | null
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          description?: string | null
          id?: string
          image_url: string
          is_active?: boolean
          position?: number
          subtitle?: string | null
          text_color?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          background_color?: string | null
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          description?: string | null
          id?: string
          image_url?: string
          is_active?: boolean
          position?: number
          subtitle?: string | null
          text_color?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          setting_key: string
          setting_type: string
          setting_value: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key: string
          setting_type?: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key?: string
          setting_type?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_theme_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          setting_key: string
          setting_type: string
          setting_value: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key: string
          setting_type: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          setting_key?: string
          setting_type?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      commission_settings: {
        Row: {
          commission_rate: number
          created_at: string
          id: string
          is_active: boolean
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          commission_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          commission_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      commission_transactions: {
        Row: {
          business_role: Database["public"]["Enums"]["user_role"]
          business_user_id: string
          commission_amount: number
          commission_rate: number
          created_at: string
          id: string
          metadata: Json | null
          payment_method_id: string | null
          payment_status: string
          processed_at: string | null
          stripe_payment_intent_id: string | null
          transaction_amount: number
          transaction_id: string
          transaction_type: string
        }
        Insert: {
          business_role: Database["public"]["Enums"]["user_role"]
          business_user_id: string
          commission_amount: number
          commission_rate: number
          created_at?: string
          id?: string
          metadata?: Json | null
          payment_method_id?: string | null
          payment_status?: string
          processed_at?: string | null
          stripe_payment_intent_id?: string | null
          transaction_amount: number
          transaction_id: string
          transaction_type: string
        }
        Update: {
          business_role?: Database["public"]["Enums"]["user_role"]
          business_user_id?: string
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          payment_method_id?: string | null
          payment_status?: string
          processed_at?: string | null
          stripe_payment_intent_id?: string | null
          transaction_amount?: number
          transaction_id?: string
          transaction_type?: string
        }
        Relationships: []
      }
      commissions: {
        Row: {
          amount: number
          beneficiary_admin_id: string | null
          created_at: string
          currency: string
          id: string
          rate: number
          source: Database["public"]["Enums"]["commission_source"]
          source_id: string
        }
        Insert: {
          amount?: number
          beneficiary_admin_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          rate?: number
          source: Database["public"]["Enums"]["commission_source"]
          source_id: string
        }
        Update: {
          amount?: number
          beneficiary_admin_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          rate?: number
          source?: Database["public"]["Enums"]["commission_source"]
          source_id?: string
        }
        Relationships: []
      }
      comprehensive_audit_logs: {
        Row: {
          action_category: string
          action_description: string
          action_type: string
          admin_id: string | null
          created_at: string
          device_info: Json | null
          geolocation: Json | null
          id: string
          ip_address: unknown | null
          metadata: Json | null
          page_route: string | null
          session_id: string | null
          severity_level: string | null
          target_resource_id: string | null
          target_resource_type: string | null
          target_user_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action_category: string
          action_description: string
          action_type: string
          admin_id?: string | null
          created_at?: string
          device_info?: Json | null
          geolocation?: Json | null
          id?: string
          ip_address?: unknown | null
          metadata?: Json | null
          page_route?: string | null
          session_id?: string | null
          severity_level?: string | null
          target_resource_id?: string | null
          target_resource_type?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action_category?: string
          action_description?: string
          action_type?: string
          admin_id?: string | null
          created_at?: string
          device_info?: Json | null
          geolocation?: Json | null
          id?: string
          ip_address?: unknown | null
          metadata?: Json | null
          page_route?: string | null
          session_id?: string | null
          severity_level?: string | null
          target_resource_id?: string | null
          target_resource_type?: string | null
          target_user_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comprehensive_audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprehensive_audit_logs_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      currencies: {
        Row: {
          code: string
          created_at: string | null
          id: number
          name: string
          symbol: string
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          id?: never
          name: string
          symbol: string
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          id?: never
          name?: string
          symbol?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      disputes: {
        Row: {
          admin_notes: string | null
          created_at: string
          dispute_type: string
          escrow_transaction_id: string
          evidence: Json | null
          id: string
          initiated_by: string
          reason: string
          resolution_amount: number | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          dispute_type: string
          escrow_transaction_id: string
          evidence?: Json | null
          id?: string
          initiated_by: string
          reason: string
          resolution_amount?: number | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          dispute_type?: string
          escrow_transaction_id?: string
          evidence?: Json | null
          id?: string
          initiated_by?: string
          reason?: string
          resolution_amount?: number | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_escrow_transaction_id_fkey"
            columns: ["escrow_transaction_id"]
            isOneToOne: false
            referencedRelation: "escrow_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      escrow_transactions: {
        Row: {
          amount: number
          appointment_id: string | null
          client_id: string
          commission_amount: number
          commission_rate: number
          created_at: string
          currency: string
          id: string
          order_id: string | null
          paystack_transaction_id: string | null
          provider_id: string
          provider_type: string
          release_conditions: Json | null
          released_at: string | null
          status: string
        }
        Insert: {
          amount: number
          appointment_id?: string | null
          client_id: string
          commission_amount: number
          commission_rate: number
          created_at?: string
          currency?: string
          id?: string
          order_id?: string | null
          paystack_transaction_id?: string | null
          provider_id: string
          provider_type: string
          release_conditions?: Json | null
          released_at?: string | null
          status?: string
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          client_id?: string
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          currency?: string
          id?: string
          order_id?: string | null
          paystack_transaction_id?: string | null
          provider_id?: string
          provider_type?: string
          release_conditions?: Json | null
          released_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "escrow_transactions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escrow_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_ledger: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          metadata: Json | null
          provider_transaction_id: string | null
          reference_id: string | null
          reference_type: string | null
          transaction_type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          provider_transaction_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          provider_transaction_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      flash_sale_items: {
        Row: {
          created_at: string
          flash_sale_id: string
          id: string
          original_price: number
          product_id: string | null
          quantity_sold: number | null
          sale_price: number
          service_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          flash_sale_id: string
          id?: string
          original_price: number
          product_id?: string | null
          quantity_sold?: number | null
          sale_price: number
          service_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          flash_sale_id?: string
          id?: string
          original_price?: number
          product_id?: string | null
          quantity_sold?: number | null
          sale_price?: number
          service_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flash_sale_items_flash_sale_id_fkey"
            columns: ["flash_sale_id"]
            isOneToOne: false
            referencedRelation: "flash_sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flash_sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flash_sale_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      flash_sale_requests: {
        Row: {
          admin_id: string
          admin_notes: string | null
          created_at: string
          flash_sale_id: string | null
          id: string
          partner_id: string
          partner_notes: string | null
          partner_response: string | null
          product_id: string | null
          proposed_description: string | null
          proposed_discount_type: string
          proposed_discount_value: number
          proposed_end_date: string
          proposed_start_date: string
          proposed_stock_limit: number | null
          proposed_title: string
          responded_at: string | null
          service_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_id: string
          admin_notes?: string | null
          created_at?: string
          flash_sale_id?: string | null
          id?: string
          partner_id: string
          partner_notes?: string | null
          partner_response?: string | null
          product_id?: string | null
          proposed_description?: string | null
          proposed_discount_type: string
          proposed_discount_value: number
          proposed_end_date: string
          proposed_start_date: string
          proposed_stock_limit?: number | null
          proposed_title: string
          responded_at?: string | null
          service_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_id?: string
          admin_notes?: string | null
          created_at?: string
          flash_sale_id?: string | null
          id?: string
          partner_id?: string
          partner_notes?: string | null
          partner_response?: string | null
          product_id?: string | null
          proposed_description?: string | null
          proposed_discount_type?: string
          proposed_discount_value?: number
          proposed_end_date?: string
          proposed_start_date?: string
          proposed_stock_limit?: number | null
          proposed_title?: string
          responded_at?: string | null
          service_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flash_sale_requests_flash_sale_id_fkey"
            columns: ["flash_sale_id"]
            isOneToOne: false
            referencedRelation: "flash_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      flash_sales: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          discount_type: string
          discount_value: number
          end_date: string
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          max_per_customer: number | null
          partner_id: string
          position: number | null
          start_date: string
          status: string
          stock_limit: number | null
          stock_remaining: number | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          discount_type: string
          discount_value: number
          end_date: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          max_per_customer?: number | null
          partner_id: string
          position?: number | null
          start_date: string
          status?: string
          stock_limit?: number | null
          stock_remaining?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          end_date?: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          max_per_customer?: number | null
          partner_id?: string
          position?: number | null
          start_date?: string
          status?: string
          stock_limit?: number | null
          stock_remaining?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flash_sales_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      live_session_analytics: {
        Row: {
          additional_data: Json | null
          id: string
          metric_type: string
          metric_value: number
          recorded_at: string
          session_id: string
        }
        Insert: {
          additional_data?: Json | null
          id?: string
          metric_type: string
          metric_value?: number
          recorded_at?: string
          session_id: string
        }
        Update: {
          additional_data?: Json | null
          id?: string
          metric_type?: string
          metric_value?: number
          recorded_at?: string
          session_id?: string
        }
        Relationships: []
      }
      live_session_messages: {
        Row: {
          created_at: string
          id: string
          is_deleted: boolean
          is_flagged: boolean
          message: string
          message_type: string
          moderation_reason: string | null
          session_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_flagged?: boolean
          message: string
          message_type?: string
          moderation_reason?: string | null
          session_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_flagged?: boolean
          message?: string
          message_type?: string
          moderation_reason?: string | null
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      live_session_participants: {
        Row: {
          id: string
          is_active: boolean
          joined_at: string
          left_at: string | null
          participant_type: string
          session_id: string
          user_id: string | null
          watch_duration_seconds: number | null
        }
        Insert: {
          id?: string
          is_active?: boolean
          joined_at?: string
          left_at?: string | null
          participant_type?: string
          session_id: string
          user_id?: string | null
          watch_duration_seconds?: number | null
        }
        Update: {
          id?: string
          is_active?: boolean
          joined_at?: string
          left_at?: string | null
          participant_type?: string
          session_id?: string
          user_id?: string | null
          watch_duration_seconds?: number | null
        }
        Relationships: []
      }
      live_session_products: {
        Row: {
          cart_additions: number | null
          clicks: number | null
          discount_percentage: number | null
          featured_at: string
          id: string
          is_currently_featured: boolean
          product_id: string
          session_id: string
          spotlight_duration_seconds: number | null
        }
        Insert: {
          cart_additions?: number | null
          clicks?: number | null
          discount_percentage?: number | null
          featured_at?: string
          id?: string
          is_currently_featured?: boolean
          product_id: string
          session_id: string
          spotlight_duration_seconds?: number | null
        }
        Update: {
          cart_additions?: number | null
          clicks?: number | null
          discount_percentage?: number | null
          featured_at?: string
          id?: string
          is_currently_featured?: boolean
          product_id?: string
          session_id?: string
          spotlight_duration_seconds?: number | null
        }
        Relationships: []
      }
      live_shopping_sessions: {
        Row: {
          actual_end: string | null
          actual_start: string | null
          agora_channel_name: string | null
          agora_token: string | null
          chat_mode: string | null
          concurrent_viewers: number | null
          created_at: string
          description: string | null
          id: string
          max_viewers: number | null
          peak_viewers: number | null
          product_ids: string[] | null
          retailer_id: string
          scheduled_start: string
          session_analytics: Json | null
          status: string
          stream_url: string | null
          title: string
          total_messages: number | null
          total_sales: number | null
          updated_at: string
        }
        Insert: {
          actual_end?: string | null
          actual_start?: string | null
          agora_channel_name?: string | null
          agora_token?: string | null
          chat_mode?: string | null
          concurrent_viewers?: number | null
          created_at?: string
          description?: string | null
          id?: string
          max_viewers?: number | null
          peak_viewers?: number | null
          product_ids?: string[] | null
          retailer_id: string
          scheduled_start: string
          session_analytics?: Json | null
          status?: string
          stream_url?: string | null
          title: string
          total_messages?: number | null
          total_sales?: number | null
          updated_at?: string
        }
        Update: {
          actual_end?: string | null
          actual_start?: string | null
          agora_channel_name?: string | null
          agora_token?: string | null
          chat_mode?: string | null
          concurrent_viewers?: number | null
          created_at?: string
          description?: string | null
          id?: string
          max_viewers?: number | null
          peak_viewers?: number | null
          product_ids?: string[] | null
          retailer_id?: string
          scheduled_start?: string
          session_analytics?: Json | null
          status?: string
          stream_url?: string | null
          title?: string
          total_messages?: number | null
          total_sales?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      manufacturer_distribution_settings: {
        Row: {
          auto_approve_orders: boolean | null
          created_at: string
          distribution_regions: string[] | null
          id: string
          is_distribution_enabled: boolean
          manufacturer_id: string
          minimum_order_quantity: number | null
          payment_terms: string | null
          shipping_cost_per_unit: number | null
          updated_at: string
          wholesale_discount_percentage: number | null
        }
        Insert: {
          auto_approve_orders?: boolean | null
          created_at?: string
          distribution_regions?: string[] | null
          id?: string
          is_distribution_enabled?: boolean
          manufacturer_id: string
          minimum_order_quantity?: number | null
          payment_terms?: string | null
          shipping_cost_per_unit?: number | null
          updated_at?: string
          wholesale_discount_percentage?: number | null
        }
        Update: {
          auto_approve_orders?: boolean | null
          created_at?: string
          distribution_regions?: string[] | null
          id?: string
          is_distribution_enabled?: boolean
          manufacturer_id?: string
          minimum_order_quantity?: number | null
          payment_terms?: string | null
          shipping_cost_per_unit?: number | null
          updated_at?: string
          wholesale_discount_percentage?: number | null
        }
        Relationships: []
      }
      notification_logs: {
        Row: {
          channel: string
          created_at: string
          error_message: string | null
          failed_at: string | null
          id: string
          order_id: string | null
          payload: Json | null
          sent_at: string | null
          type: string
          user_id: string
        }
        Insert: {
          channel: string
          created_at?: string
          error_message?: string | null
          failed_at?: string | null
          id?: string
          order_id?: string | null
          payload?: Json | null
          sent_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          error_message?: string | null
          failed_at?: string | null
          id?: string
          order_id?: string | null
          payload?: Json | null
          sent_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          email_notifications: boolean | null
          id: string
          notification_types: Json | null
          push_notifications: boolean | null
          updated_at: string
          user_id: string
          whatsapp_notifications: boolean | null
        }
        Insert: {
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          notification_types?: Json | null
          push_notifications?: boolean | null
          updated_at?: string
          user_id: string
          whatsapp_notifications?: boolean | null
        }
        Update: {
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          notification_types?: Json | null
          push_notifications?: boolean | null
          updated_at?: string
          user_id?: string
          whatsapp_notifications?: boolean | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          message: string
          metadata: Json | null
          read: boolean
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          message: string
          metadata?: Json | null
          read?: boolean
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          message?: string
          metadata?: Json | null
          read?: boolean
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_requirements: {
        Row: {
          created_at: string
          description: string | null
          field_type: Database["public"]["Enums"]["onboarding_field_type"]
          id: string
          is_active: boolean
          is_mandatory: boolean
          is_payment_related: boolean | null
          label: string
          placeholder: string | null
          position: number
          role: Database["public"]["Enums"]["user_role"]
          select_options: Json | null
          updated_at: string
          validation_rules: Json | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          field_type: Database["public"]["Enums"]["onboarding_field_type"]
          id?: string
          is_active?: boolean
          is_mandatory?: boolean
          is_payment_related?: boolean | null
          label: string
          placeholder?: string | null
          position?: number
          role: Database["public"]["Enums"]["user_role"]
          select_options?: Json | null
          updated_at?: string
          validation_rules?: Json | null
        }
        Update: {
          created_at?: string
          description?: string | null
          field_type?: Database["public"]["Enums"]["onboarding_field_type"]
          id?: string
          is_active?: boolean
          is_mandatory?: boolean
          is_payment_related?: boolean | null
          label?: string
          placeholder?: string | null
          position?: number
          role?: Database["public"]["Enums"]["user_role"]
          select_options?: Json | null
          updated_at?: string
          validation_rules?: Json | null
        }
        Relationships: []
      }
      onboarding_reviews: {
        Row: {
          admin_id: string
          created_at: string
          id: string
          notes: string | null
          rejection_reason: string | null
          status: Database["public"]["Enums"]["onboarding_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_id: string
          created_at?: string
          id?: string
          notes?: string | null
          rejection_reason?: string | null
          status: Database["public"]["Enums"]["onboarding_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["onboarding_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_reviews_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "onboarding_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_submissions: {
        Row: {
          created_at: string
          file_url: string | null
          id: string
          requirement_id: string
          updated_at: string
          user_id: string
          value: string | null
        }
        Insert: {
          created_at?: string
          file_url?: string | null
          id?: string
          requirement_id: string
          updated_at?: string
          user_id: string
          value?: string | null
        }
        Update: {
          created_at?: string
          file_url?: string | null
          id?: string
          requirement_id?: string
          updated_at?: string
          user_id?: string
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_submissions_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "onboarding_requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "onboarding_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_disputes: {
        Row: {
          admin_notes: string | null
          client_id: string
          created_at: string
          evidence: Json | null
          id: string
          order_id: string
          reason: string
          resolved_at: string | null
          status: string
          vendor_id: string
        }
        Insert: {
          admin_notes?: string | null
          client_id: string
          created_at?: string
          evidence?: Json | null
          id?: string
          order_id: string
          reason: string
          resolved_at?: string | null
          status?: string
          vendor_id: string
        }
        Update: {
          admin_notes?: string | null
          client_id?: string
          created_at?: string
          evidence?: Json | null
          id?: string
          order_id?: string
          reason?: string
          resolved_at?: string | null
          status?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          currency: string | null
          id: string
          order_id: string
          product_id: string
          quantity: number
          ref_id: string | null
          subtotal: number | null
          title: string | null
          total_price: number
          type: string | null
          unit_price: number
        }
        Insert: {
          created_at?: string
          currency?: string | null
          id?: string
          order_id: string
          product_id: string
          quantity: number
          ref_id?: string | null
          subtotal?: number | null
          title?: string | null
          total_price: number
          type?: string | null
          unit_price: number
        }
        Update: {
          created_at?: string
          currency?: string | null
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          ref_id?: string | null
          subtotal?: number | null
          title?: string | null
          total_price?: number
          type?: string | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          auto_release_at: string | null
          client_id: string | null
          commission_amount: number | null
          commission_rate: number | null
          completed_at: string | null
          completion_confirmed_at: string | null
          confirmed_at: string | null
          created_at: string
          currency: string
          customer_email: string
          customer_phone: string | null
          disputed_at: string | null
          escrow_amount: number | null
          escrow_status: string | null
          id: string
          manufacturer_id: string | null
          notes: string | null
          retailer_id: string | null
          service_id: string | null
          service_type: string | null
          shipping_address: Json | null
          status: Database["public"]["Enums"]["order_status"]
          status_enhanced:
            | Database["public"]["Enums"]["order_status_enhanced"]
            | null
          total_amount: number
          updated_at: string
          user_id: string | null
          vendor_id: string | null
        }
        Insert: {
          auto_release_at?: string | null
          client_id?: string | null
          commission_amount?: number | null
          commission_rate?: number | null
          completed_at?: string | null
          completion_confirmed_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          customer_email: string
          customer_phone?: string | null
          disputed_at?: string | null
          escrow_amount?: number | null
          escrow_status?: string | null
          id?: string
          manufacturer_id?: string | null
          notes?: string | null
          retailer_id?: string | null
          service_id?: string | null
          service_type?: string | null
          shipping_address?: Json | null
          status?: Database["public"]["Enums"]["order_status"]
          status_enhanced?:
            | Database["public"]["Enums"]["order_status_enhanced"]
            | null
          total_amount: number
          updated_at?: string
          user_id?: string | null
          vendor_id?: string | null
        }
        Update: {
          auto_release_at?: string | null
          client_id?: string | null
          commission_amount?: number | null
          commission_rate?: number | null
          completed_at?: string | null
          completion_confirmed_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string
          customer_phone?: string | null
          disputed_at?: string | null
          escrow_amount?: number | null
          escrow_status?: string | null
          id?: string
          manufacturer_id?: string | null
          notes?: string | null
          retailer_id?: string | null
          service_id?: string | null
          service_type?: string | null
          shipping_address?: Json | null
          status?: Database["public"]["Enums"]["order_status"]
          status_enhanced?:
            | Database["public"]["Enums"]["order_status_enhanced"]
            | null
          total_amount?: number
          updated_at?: string
          user_id?: string | null
          vendor_id?: string | null
        }
        Relationships: []
      }
      partner_deletion_requests: {
        Row: {
          completed_at: string | null
          confirmation_steps: Json | null
          created_at: string
          deletion_type: string
          id: string
          impact_assessment: Json | null
          partner_id: string
          reason: string
          requested_by: string
          scheduled_deletion_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          confirmation_steps?: Json | null
          created_at?: string
          deletion_type?: string
          id?: string
          impact_assessment?: Json | null
          partner_id: string
          reason: string
          requested_by: string
          scheduled_deletion_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          confirmation_steps?: Json | null
          created_at?: string
          deletion_type?: string
          id?: string
          impact_assessment?: Json | null
          partner_id?: string
          reason?: string
          requested_by?: string
          scheduled_deletion_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_deletion_requests_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_deletion_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_flash_sale_preferences: {
        Row: {
          auto_approve_threshold: number | null
          categories_opted_in: string[] | null
          created_at: string
          id: string
          is_active: boolean | null
          max_discount_percentage: number | null
          min_notice_hours: number | null
          partner_id: string
          seasonal_participation: boolean | null
          updated_at: string
        }
        Insert: {
          auto_approve_threshold?: number | null
          categories_opted_in?: string[] | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          max_discount_percentage?: number | null
          min_notice_hours?: number | null
          partner_id: string
          seasonal_participation?: boolean | null
          updated_at?: string
        }
        Update: {
          auto_approve_threshold?: number | null
          categories_opted_in?: string[] | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          max_discount_percentage?: number | null
          min_notice_hours?: number | null
          partner_id?: string
          seasonal_participation?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      payment_accounts: {
        Row: {
          account_data: Json
          account_type: string
          created_at: string
          id: string
          is_default: boolean | null
          is_verified: boolean | null
          provider: string
          provider_account_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_data: Json
          account_type: string
          created_at?: string
          id?: string
          is_default?: boolean | null
          is_verified?: boolean | null
          provider: string
          provider_account_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_data?: Json
          account_type?: string
          created_at?: string
          id?: string
          is_default?: boolean | null
          is_verified?: boolean | null
          provider?: string
          provider_account_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          card_brand: string
          card_exp_month: number
          card_exp_year: number
          card_last4: string
          created_at: string
          id: string
          is_active: boolean
          is_default: boolean
          stripe_payment_method_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          card_brand: string
          card_exp_month: number
          card_exp_year: number
          card_last4: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          stripe_payment_method_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          card_brand?: string
          card_exp_month?: number
          card_exp_year?: number
          card_last4?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          stripe_payment_method_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_provider_settings: {
        Row: {
          configuration: Json | null
          created_at: string
          id: string
          is_active: boolean
          provider: Database["public"]["Enums"]["payment_provider"]
          supported_currencies: string[]
          updated_at: string
        }
        Insert: {
          configuration?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          provider: Database["public"]["Enums"]["payment_provider"]
          supported_currencies?: string[]
          updated_at?: string
        }
        Update: {
          configuration?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          provider?: Database["public"]["Enums"]["payment_provider"]
          supported_currencies?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          order_id: string
          provider: Database["public"]["Enums"]["payment_provider"]
          provider_response: Json | null
          provider_transaction_id: string | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency: string
          id?: string
          order_id: string
          provider: Database["public"]["Enums"]["payment_provider"]
          provider_response?: Json | null
          provider_transaction_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          order_id?: string
          provider?: Database["public"]["Enums"]["payment_provider"]
          provider_response?: Json | null
          provider_transaction_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_queue: {
        Row: {
          amount: number
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          payment_account_id: string
          paystack_transfer_id: string | null
          processed_at: string | null
          retry_count: number | null
          scheduled_for: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          payment_account_id: string
          paystack_transfer_id?: string | null
          processed_at?: string | null
          retry_count?: number | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          payment_account_id?: string
          paystack_transfer_id?: string | null
          processed_at?: string | null
          retry_count?: number | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_queue_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "payment_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string
          currency: string
          id: string
          payment_account_id: string | null
          processed_at: string | null
          requested_at: string
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string
          currency?: string
          id?: string
          payment_account_id?: string | null
          processed_at?: string | null
          requested_at?: string
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          payment_account_id?: string | null
          processed_at?: string | null
          requested_at?: string
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payouts: {
        Row: {
          amount: number
          commission: number
          created_at: string
          id: string
          order_id: string
          paystack_response: Json | null
          paystack_transaction_id: string | null
          released_at: string | null
          status: string
          vendor_id: string
        }
        Insert: {
          amount: number
          commission: number
          created_at?: string
          id?: string
          order_id: string
          paystack_response?: Json | null
          paystack_transaction_id?: string | null
          released_at?: string | null
          status?: string
          vendor_id: string
        }
        Update: {
          amount?: number
          commission?: number
          created_at?: string
          id?: string
          order_id?: string
          paystack_response?: Json | null
          paystack_transaction_id?: string | null
          released_at?: string | null
          status?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          manufacturer_id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          manufacturer_id: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          manufacturer_id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_categories_new: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          level: number
          name: string
          parent_id: string | null
          position: number
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          level: number
          name: string
          parent_id?: string | null
          position?: number
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          level?: number
          name?: string
          parent_id?: string | null
          position?: number
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_new_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories_new"
            referencedColumns: ["id"]
          },
        ]
      }
      product_category_mappings: {
        Row: {
          category_id: string
          created_at: string
          id: string
          product_id: string
        }
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          created_at: string
          created_by_role: Database["public"]["Enums"]["user_role"] | null
          currency: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          manufacturer_id: string | null
          name: string
          price: number
          qc_status: string | null
          retailer_id: string
          sku: string | null
          stock_quantity: number
          subcategory: string | null
          tags: string[] | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by_role?: Database["public"]["Enums"]["user_role"] | null
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          manufacturer_id?: string | null
          name: string
          price: number
          qc_status?: string | null
          retailer_id: string
          sku?: string | null
          stock_quantity?: number
          subcategory?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by_role?: Database["public"]["Enums"]["user_role"] | null
          currency?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          manufacturer_id?: string | null
          name?: string
          price?: number
          qc_status?: string | null
          retailer_id?: string
          sku?: string | null
          stock_quantity?: number
          subcategory?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_retailer_id_fkey"
            columns: ["retailer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          business_address: string | null
          business_description: string | null
          business_name: string | null
          business_phone: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          is_suspended: boolean
          is_verified: boolean | null
          onboarding_status:
            | Database["public"]["Enums"]["onboarding_status"]
            | null
          payment_account_details: Json | null
          payment_account_type: string | null
          payment_details_verified: boolean | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          suspended_at: string | null
          suspended_by: string | null
          suspension_reason: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          business_address?: string | null
          business_description?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          is_suspended?: boolean
          is_verified?: boolean | null
          onboarding_status?:
            | Database["public"]["Enums"]["onboarding_status"]
            | null
          payment_account_details?: Json | null
          payment_account_type?: string | null
          payment_details_verified?: boolean | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          suspended_at?: string | null
          suspended_by?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          business_address?: string | null
          business_description?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          is_suspended?: boolean
          is_verified?: boolean | null
          onboarding_status?:
            | Database["public"]["Enums"]["onboarding_status"]
            | null
          payment_account_details?: Json | null
          payment_account_type?: string | null
          payment_details_verified?: boolean | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          suspended_at?: string | null
          suspended_by?: string | null
          suspension_reason?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      restock_requests: {
        Row: {
          admin_notes: string | null
          approved_quantity: number | null
          created_at: string
          fulfilled_at: string | null
          id: string
          manufacturer_id: string
          product_id: string
          request_notes: string | null
          requested_at: string
          requested_quantity: number
          responded_at: string | null
          retailer_id: string
          status: string
          total_amount: number | null
          unit_price: number | null
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          approved_quantity?: number | null
          created_at?: string
          fulfilled_at?: string | null
          id?: string
          manufacturer_id: string
          product_id: string
          request_notes?: string | null
          requested_at?: string
          requested_quantity?: number
          responded_at?: string | null
          retailer_id: string
          status?: string
          total_amount?: number | null
          unit_price?: number | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          approved_quantity?: number | null
          created_at?: string
          fulfilled_at?: string | null
          id?: string
          manufacturer_id?: string
          product_id?: string
          request_notes?: string | null
          requested_at?: string
          requested_quantity?: number
          responded_at?: string | null
          retailer_id?: string
          status?: string
          total_amount?: number | null
          unit_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "restock_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      retailer_manufacturer_orders: {
        Row: {
          created_at: string
          currency: string
          id: string
          items: Json
          manufacturer_id: string
          notes: string | null
          retailer_id: string
          status: Database["public"]["Enums"]["order_status_new"]
          total_amount: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          items?: Json
          manufacturer_id: string
          notes?: string | null
          retailer_id: string
          status?: Database["public"]["Enums"]["order_status_new"]
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          items?: Json
          manufacturer_id?: string
          notes?: string | null
          retailer_id?: string
          status?: Database["public"]["Enums"]["order_status_new"]
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      role_audit_logs: {
        Row: {
          action: string
          changed_by: string
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          user_id: string
        }
        Insert: {
          action: string
          changed_by: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          user_id: string
        }
        Update: {
          action?: string
          changed_by?: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      service_appointments: {
        Row: {
          appointment_date: string
          created_at: string
          currency: string
          duration_minutes: number
          id: string
          notes: string | null
          order_id: string
          service_id: string
          service_price: number
          staff_id: string | null
          status: string
          updated_at: string
          vendor_id: string
        }
        Insert: {
          appointment_date?: string
          created_at?: string
          currency?: string
          duration_minutes: number
          id?: string
          notes?: string | null
          order_id: string
          service_id: string
          service_price: number
          staff_id?: string | null
          status?: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          appointment_date?: string
          created_at?: string
          currency?: string
          duration_minutes?: number
          id?: string
          notes?: string | null
          order_id?: string
          service_id?: string
          service_price?: number
          staff_id?: string | null
          status?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          level: number
          name: string
          parent_id: string | null
          position: number
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          level: number
          name: string
          parent_id?: string | null
          position?: number
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          level?: number
          name?: string
          parent_id?: string | null
          position?: number
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      service_reviews: {
        Row: {
          appointment_id: string
          client_id: string
          created_at: string
          id: string
          rating: number
          review_text: string | null
          service_id: string
          staff_id: string | null
          vendor_id: string
        }
        Insert: {
          appointment_id: string
          client_id: string
          created_at?: string
          id?: string
          rating: number
          review_text?: string | null
          service_id: string
          staff_id?: string | null
          vendor_id: string
        }
        Update: {
          appointment_id?: string
          client_id?: string
          created_at?: string
          id?: string
          rating?: number
          review_text?: string | null
          service_id?: string
          staff_id?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_reviews_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_reviews_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          actual_service_id: string | null
          category: string | null
          category_id: string | null
          created_at: string
          currency: string
          delivery_method: string | null
          description: string | null
          duration_minutes: number
          id: string
          image_url: string | null
          is_active: boolean
          metadata: Json | null
          name: string
          price: number
          subcategory_id: string | null
          updated_at: string
          vendor_id: string
        }
        Insert: {
          actual_service_id?: string | null
          category?: string | null
          category_id?: string | null
          created_at?: string
          currency?: string
          delivery_method?: string | null
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          metadata?: Json | null
          name: string
          price: number
          subcategory_id?: string | null
          updated_at?: string
          vendor_id: string
        }
        Update: {
          actual_service_id?: string | null
          category?: string | null
          category_id?: string | null
          created_at?: string
          currency?: string
          delivery_method?: string | null
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          metadata?: Json | null
          name?: string
          price?: number
          subcategory_id?: string | null
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_actual_service_id_fkey"
            columns: ["actual_service_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_status_updates: {
        Row: {
          id: string
          location: string | null
          metadata: Json | null
          notes: string | null
          previous_status: Database["public"]["Enums"]["shipment_status"] | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
          updated_at: string
          updated_by: string
        }
        Insert: {
          id?: string
          location?: string | null
          metadata?: Json | null
          notes?: string | null
          previous_status?:
            | Database["public"]["Enums"]["shipment_status"]
            | null
          shipment_id: string
          status: Database["public"]["Enums"]["shipment_status"]
          updated_at?: string
          updated_by: string
        }
        Update: {
          id?: string
          location?: string | null
          metadata?: Json | null
          notes?: string | null
          previous_status?:
            | Database["public"]["Enums"]["shipment_status"]
            | null
          shipment_id?: string
          status?: Database["public"]["Enums"]["shipment_status"]
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_status_updates_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          actual_delivery_date: string | null
          created_at: string
          created_by: string
          delivery_address: Json | null
          delivery_notes: string | null
          delivery_partner: string
          estimated_delivery_date: string | null
          id: string
          order_id: string
          shipment_number: string
          tracking_number: string | null
          updated_at: string
        }
        Insert: {
          actual_delivery_date?: string | null
          created_at?: string
          created_by: string
          delivery_address?: Json | null
          delivery_notes?: string | null
          delivery_partner: string
          estimated_delivery_date?: string | null
          id?: string
          order_id: string
          shipment_number: string
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          actual_delivery_date?: string | null
          created_at?: string
          created_by?: string
          delivery_address?: Json | null
          delivery_notes?: string | null
          delivery_partner?: string
          estimated_delivery_date?: string | null
          id?: string
          order_id?: string
          shipment_number?: string
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      staff: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          specialties: string[] | null
          updated_at: string
          vendor_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          specialties?: string[] | null
          updated_at?: string
          vendor_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          specialties?: string[] | null
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      staff_assignments: {
        Row: {
          assigned_by: string
          created_at: string
          id: string
          is_active: boolean
          permissions: Json
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_by: string
          created_at?: string
          id?: string
          is_active?: boolean
          permissions?: Json
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_by?: string
          created_at?: string
          id?: string
          is_active?: boolean
          permissions?: Json
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ticket_audit_logs: {
        Row: {
          action_type: string
          id: string
          metadata: Json | null
          new_value: string | null
          performed_at: string
          performed_by: string
          previous_value: string | null
          ticket_id: string
        }
        Insert: {
          action_type: string
          id?: string
          metadata?: Json | null
          new_value?: string | null
          performed_at?: string
          performed_by: string
          previous_value?: string | null
          ticket_id: string
        }
        Update: {
          action_type?: string
          id?: string
          metadata?: Json | null
          new_value?: string | null
          performed_at?: string
          performed_by?: string
          previous_value?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_audit_logs_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_categories: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      ticket_conversations: {
        Row: {
          attachments: Json | null
          created_at: string
          created_by: string
          id: string
          is_internal: boolean
          message: string
          ticket_id: string
          updated_at: string
        }
        Insert: {
          attachments?: Json | null
          created_at?: string
          created_by: string
          id?: string
          is_internal?: boolean
          message: string
          ticket_id: string
          updated_at?: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          created_by?: string
          id?: string
          is_internal?: boolean
          message?: string
          ticket_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_conversations_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_responses: {
        Row: {
          attachments: Json | null
          created_at: string
          id: string
          is_internal: boolean
          message: string
          ticket_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          attachments?: Json | null
          created_at?: string
          id?: string
          is_internal?: boolean
          message: string
          ticket_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          id?: string
          is_internal?: boolean
          message?: string
          ticket_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_responses_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          appointment_id: string | null
          assigned_to: string | null
          category_id: string | null
          client_id: string | null
          closed_at: string | null
          created_at: string
          created_by: string
          description: string
          due_date: string | null
          escalated_at: string | null
          feedback: string | null
          id: string
          last_activity_at: string | null
          metadata: Json | null
          order_id: string | null
          priority: string
          resolved_at: string | null
          satisfaction_rating: number | null
          status: string
          tags: string[] | null
          ticket_number: string
          title: string
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          assigned_to?: string | null
          category_id?: string | null
          client_id?: string | null
          closed_at?: string | null
          created_at?: string
          created_by: string
          description: string
          due_date?: string | null
          escalated_at?: string | null
          feedback?: string | null
          id?: string
          last_activity_at?: string | null
          metadata?: Json | null
          order_id?: string | null
          priority?: string
          resolved_at?: string | null
          satisfaction_rating?: number | null
          status?: string
          tags?: string[] | null
          ticket_number: string
          title: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          assigned_to?: string | null
          category_id?: string | null
          client_id?: string | null
          closed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string
          due_date?: string | null
          escalated_at?: string | null
          feedback?: string | null
          id?: string
          last_activity_at?: string | null
          metadata?: Json | null
          order_id?: string | null
          priority?: string
          resolved_at?: string | null
          satisfaction_rating?: number | null
          status?: string
          tags?: string[] | null
          ticket_number?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "ticket_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_role_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          role_id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_role_assignments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "user_roles_dynamic"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles_dynamic: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          permissions: Json | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          permissions?: Json | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          permissions?: Json | null
        }
        Relationships: []
      }
      vendor_commission_settings: {
        Row: {
          auto_release_hours: number
          commission_rate: number
          created_at: string
          id: string
          is_active: boolean
          updated_at: string
          vendor_id: string
        }
        Insert: {
          auto_release_hours?: number
          commission_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
          vendor_id: string
        }
        Update: {
          auto_release_hours?: number
          commission_rate?: number
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      vendor_schedule_slots: {
        Row: {
          appointment_id: string | null
          created_at: string
          id: string
          is_blocked: boolean
          slot_date: string
          slot_time: string
          updated_at: string
          vendor_id: string
        }
        Insert: {
          appointment_id?: string | null
          created_at?: string
          id?: string
          is_blocked?: boolean
          slot_date: string
          slot_time: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          appointment_id?: string | null
          created_at?: string
          id?: string
          is_blocked?: boolean
          slot_date?: string
          slot_time?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: []
      }
      vendor_transactions: {
        Row: {
          amount: number
          booking_id: string | null
          commission_amount: number
          created_at: string | null
          currency: string
          id: string
          net_amount: number
          order_id: string | null
          status: string
          transaction_type: string
          updated_at: string | null
          vendor_id: string
        }
        Insert: {
          amount: number
          booking_id?: string | null
          commission_amount?: number
          created_at?: string | null
          currency?: string
          id?: string
          net_amount: number
          order_id?: string | null
          status?: string
          transaction_type?: string
          updated_at?: string | null
          vendor_id: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          commission_amount?: number
          created_at?: string | null
          currency?: string
          id?: string
          net_amount?: number
          order_id?: string | null
          status?: string
          transaction_type?: string
          updated_at?: string | null
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlist: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_commission: {
        Args: {
          transaction_amount: number
          user_role: Database["public"]["Enums"]["user_role"]
        }
        Returns: number
      }
      can_user_view_order: {
        Args: { target_order_id: string }
        Returns: boolean
      }
      delete_partner: {
        Args: {
          p_deletion_type?: string
          p_partner_id: string
          p_reason?: string
        }
        Returns: boolean
      }
      generate_b2b_order_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_shipment_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_slug: {
        Args: { input_text: string }
        Returns: string
      }
      generate_ticket_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_commission_rate: {
        Args: { user_role: Database["public"]["Enums"]["user_role"] }
        Returns: number
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      has_staff_role: {
        Args: { staff_role: string; user_id: string }
        Returns: boolean
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      log_admin_action: {
        Args: {
          p_action_category: string
          p_action_description: string
          p_action_type: string
          p_device_info?: Json
          p_geolocation?: Json
          p_ip_address?: unknown
          p_metadata?: Json
          p_page_route?: string
          p_session_id?: string
          p_severity_level?: string
          p_target_resource_id?: string
          p_target_resource_type?: string
          p_target_user_id?: string
          p_user_agent?: string
        }
        Returns: string
      }
      reinstate_business: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      suspend_business: {
        Args: { suspension_reason?: string; target_user_id: string }
        Returns: boolean
      }
      update_user_onboarding_status: {
        Args: {
          admin_notes?: string
          new_status: Database["public"]["Enums"]["onboarding_status"]
          rejection_reason?: string
          target_user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      appointment_status_enhanced:
        | "pending"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "client_confirmed"
        | "cancelled"
        | "no_show"
        | "disputed"
      booking_status:
        | "pending"
        | "confirmed"
        | "completed"
        | "cancelled"
        | "rejected"
      commission_source: "product" | "service"
      onboarding_field_type:
        | "text"
        | "textarea"
        | "select"
        | "file"
        | "email"
        | "phone"
        | "url"
        | "rich_text"
      onboarding_status:
        | "pending"
        | "in_progress"
        | "submitted"
        | "approved"
        | "rejected"
        | "revision_requested"
      order_status:
        | "pending"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "pending_confirmation"
        | "confirmed"
      order_status_enhanced:
        | "pending"
        | "paid"
        | "processing"
        | "shipped"
        | "delivered"
        | "completed"
        | "cancelled"
        | "refunded"
        | "disputed"
      order_status_new:
        | "pending"
        | "paid"
        | "processing"
        | "fulfilled"
        | "cancelled"
      payment_provider: "stripe" | "paystack" | "mpesa"
      payment_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "refunded"
      shipment_status:
        | "pending"
        | "dispatched"
        | "in_transit"
        | "out_for_delivery"
        | "delivered"
        | "failed_delivery"
        | "returned"
      user_role: "client" | "vendor" | "retailer" | "admin" | "manufacturer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      appointment_status_enhanced: [
        "pending",
        "confirmed",
        "in_progress",
        "completed",
        "client_confirmed",
        "cancelled",
        "no_show",
        "disputed",
      ],
      booking_status: [
        "pending",
        "confirmed",
        "completed",
        "cancelled",
        "rejected",
      ],
      commission_source: ["product", "service"],
      onboarding_field_type: [
        "text",
        "textarea",
        "select",
        "file",
        "email",
        "phone",
        "url",
        "rich_text",
      ],
      onboarding_status: [
        "pending",
        "in_progress",
        "submitted",
        "approved",
        "rejected",
        "revision_requested",
      ],
      order_status: [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "pending_confirmation",
        "confirmed",
      ],
      order_status_enhanced: [
        "pending",
        "paid",
        "processing",
        "shipped",
        "delivered",
        "completed",
        "cancelled",
        "refunded",
        "disputed",
      ],
      order_status_new: [
        "pending",
        "paid",
        "processing",
        "fulfilled",
        "cancelled",
      ],
      payment_provider: ["stripe", "paystack", "mpesa"],
      payment_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "refunded",
      ],
      shipment_status: [
        "pending",
        "dispatched",
        "in_transit",
        "out_for_delivery",
        "delivered",
        "failed_delivery",
        "returned",
      ],
      user_role: ["client", "vendor", "retailer", "admin", "manufacturer"],
    },
  },
} as const
