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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      advisor_rate_limits: {
        Row: {
          hits: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          hits?: number
          key: string
          window_start?: string
        }
        Update: {
          hits?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      ai_leads: {
        Row: {
          ai_email_content: string | null
          city: string | null
          consent: boolean
          contact: string
          created_at: string
          email_sent_at: string | null
          event_date: string | null
          event_type: string | null
          id: string
          name: string
          notes: string | null
          outreach_status: string | null
        }
        ComputedFields: never
        Insert: {
          ai_email_content?: string | null
          city?: string | null
          consent?: boolean
          contact: string
          created_at?: string
          email_sent_at?: string | null
          event_date?: string | null
          event_type?: string | null
          id?: string
          name: string
          notes?: string | null
          outreach_status?: string | null
        }
        Update: {
          ai_email_content?: string | null
          city?: string | null
          consent?: boolean
          contact?: string
          created_at?: string
          email_sent_at?: string | null
          event_date?: string | null
          event_type?: string | null
          id?: string
          name?: string
          notes?: string | null
          outreach_status?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          category: string
          commission_amount: number | null
          commission_rate: number
          couple_label: string
          couple_user_id: string | null
          created_at: string
          created_by: string
          currency: string
          event_date: string
          gross_amount: number
          id: string
          note: string | null
          status: string
          vendor_name: string
          vendor_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          commission_amount?: never
          commission_rate?: number
          couple_label: string
          couple_user_id?: string | null
          created_at?: string
          created_by: string
          currency?: string
          event_date: string
          gross_amount: number
          id?: string
          note?: string | null
          status?: string
          vendor_name: string
          vendor_user_id?: string | null
        }
        Update: {
          category?: string
          commission_amount?: never
          commission_rate?: number
          couple_label?: string
          couple_user_id?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          event_date?: string
          gross_amount?: number
          id?: string
          note?: string | null
          status?: string
          vendor_name?: string
          vendor_user_id?: string | null
        }
        Relationships: []
      }
      checkout_starts: {
        Row: {
          addon_photo_stream: boolean
          amount: number
          bundle: string | null
          coupon_code: string | null
          created_at: string
          id: string
          phone: string | null
          plan: string
          purchase_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          addon_photo_stream?: boolean
          amount?: number
          bundle?: string | null
          coupon_code?: string | null
          created_at?: string
          id: string
          phone?: string | null
          plan: string
          purchase_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          addon_photo_stream?: boolean
          amount?: number
          bundle?: string | null
          coupon_code?: string | null
          created_at?: string
          id?: string
          phone?: string | null
          plan?: string
          purchase_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkout_starts_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "event_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_unlocks: {
        Row: {
          code: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          code?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_unlocks_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["code"]
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean
          amount_off: number | null
          code: string
          created_at: string
          description: string | null
          expires_at: string | null
          percent_off: number | null
          plan: string | null
          starts_at: string | null
          unlock_trigger: string | null
          valid_hours: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_off?: number | null
          code: string
          created_at?: string
          description?: string | null
          expires_at?: string | null
          percent_off?: number | null
          plan?: string | null
          starts_at?: string | null
          unlock_trigger?: string | null
          valid_hours?: number | null
        }
        Update: {
          active?: boolean
          amount_off?: number | null
          code?: string
          created_at?: string
          description?: string | null
          expires_at?: string | null
          percent_off?: number | null
          plan?: string | null
          starts_at?: string | null
          unlock_trigger?: string | null
          valid_hours?: number | null
        }
        Relationships: []
      }
      creator_vip_codes: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          feedback: string | null
          id: string
          partner_id: string
          redeemed_at: string | null
          redeemed_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          feedback?: string | null
          id?: string
          partner_id: string
          redeemed_at?: string | null
          redeemed_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          feedback?: string | null
          id?: string
          partner_id?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_vip_codes_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_email_deliveries: {
        Row: {
          campaign: string
          created_at: string
          id: string
          provider_id: string | null
          sent_at: string | null
          status: string
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          created_at?: string
          id?: string
          provider_id?: string | null
          sent_at?: string | null
          status?: string
          subscription_id: string
        }
        Update: {
          campaign?: string
          created_at?: string
          id?: string
          provider_id?: string | null
          sent_at?: string | null
          status?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_email_deliveries_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "customer_email_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_email_runtime: {
        Row: {
          consent_cursor: string | null
          id: boolean
          lease_id: string | null
          lease_until: string
          subscription_cursor: string | null
        }
        ComputedFields: never
        Insert: {
          consent_cursor?: string | null
          id?: boolean
          lease_id?: string | null
          lease_until?: string
          subscription_cursor?: string | null
        }
        Update: {
          consent_cursor?: string | null
          id?: boolean
          lease_id?: string | null
          lease_until?: string
          subscription_cursor?: string | null
        }
        Relationships: []
      }
      customer_email_subscriptions: {
        Row: {
          confirmed_at: string | null
          consent: boolean
          consent_at: string | null
          created_at: string
          email: string
          id: string
          lang: string
          source: string
          token: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          consent?: boolean
          consent_at?: string | null
          created_at?: string
          email: string
          id?: string
          lang?: string
          source: string
          token?: string
          user_id?: string | null
        }
        Update: {
          confirmed_at?: string | null
          consent?: boolean
          consent_at?: string | null
          created_at?: string
          email?: string
          id?: string
          lang?: string
          source?: string
          token?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_email_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_purchases: {
        Row: {
          addon_photo_stream: boolean
          amount: number
          base_amount: number | null
          bundle: string | null
          coupon_code: string | null
          created_at: string
          currency: string
          discount_amount: number
          environment: string
          id: string
          iris_declared_at: string | null
          is_early_bird: boolean
          paddle_transaction_id: string | null
          paid_at: string | null
          parent_purchase_id: string | null
          plan: string
          price_id: string | null
          price_set_at: string | null
          reserved_until: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          addon_photo_stream?: boolean
          amount?: number
          base_amount?: number | null
          bundle?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          discount_amount?: number
          environment?: string
          id?: string
          iris_declared_at?: string | null
          is_early_bird?: boolean
          paddle_transaction_id?: string | null
          paid_at?: string | null
          parent_purchase_id?: string | null
          plan: string
          price_id?: string | null
          price_set_at?: string | null
          reserved_until?: string | null
          status?: string
          user_id: string
        }
        Update: {
          addon_photo_stream?: boolean
          amount?: number
          base_amount?: number | null
          bundle?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          discount_amount?: number
          environment?: string
          id?: string
          iris_declared_at?: string | null
          is_early_bird?: boolean
          paddle_transaction_id?: string | null
          paid_at?: string | null
          parent_purchase_id?: string | null
          plan?: string
          price_id?: string | null
          price_set_at?: string | null
          reserved_until?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_purchases_parent_purchase_id_fkey"
            columns: ["parent_purchase_id"]
            isOneToOne: false
            referencedRelation: "event_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_vendors: {
        Row: {
          created_at: string
          id: string
          user_id: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          vendor_id?: string
        }
        Relationships: []
      }
      guestbook_entries: {
        Row: {
          author_name: string
          created_at: string
          event_slug: string
          id: string
          message: string
          photo_path: string | null
        }
        ComputedFields: never
        Insert: {
          author_name: string
          created_at?: string
          event_slug: string
          id?: string
          message: string
          photo_path?: string | null
        }
        Update: {
          author_name?: string
          created_at?: string
          event_slug?: string
          id?: string
          message?: string
          photo_path?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          categories: string[] | null
          created_at: string | null
          email: string
          event_date: string | null
          id: string
          meta: Json | null
          name: string | null
          phone: string | null
          region: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          categories?: string[] | null
          created_at?: string | null
          email: string
          event_date?: string | null
          id?: string
          meta?: Json | null
          name?: string | null
          phone?: string | null
          region?: string | null
          source: string
        }
        Update: {
          categories?: string[] | null
          created_at?: string | null
          email?: string
          event_date?: string | null
          id?: string
          meta?: Json | null
          name?: string | null
          phone?: string | null
          region?: string | null
          source?: string
        }
        Relationships: []
      }
      marketing_consents: {
        Row: {
          consent: boolean
          consent_at: string | null
          created_at: string
          event_type: string | null
          source: string | null
          unsubscribe_token: string
          updated_at: string
          user_id: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          consent_at?: string | null
          created_at?: string
          event_type?: string | null
          source?: string | null
          unsubscribe_token?: string
          updated_at?: string
          user_id: string
          withdrawn_at?: string | null
        }
        Update: {
          consent?: boolean
          consent_at?: string | null
          created_at?: string
          event_type?: string | null
          source?: string | null
          unsubscribe_token?: string
          updated_at?: string
          user_id?: string
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      outreach_contacts: {
        Row: {
          ai_email_content: string | null
          ai_email_subject: string | null
          ai_invitation_draft: string | null
          business_name: string | null
          category: string | null
          city: string | null
          consent: boolean | null
          created_at: string | null
          email: string
          email_sent_at: string | null
          error: string | null
          event_type: string | null
          id: string
          name: string | null
          phone: string | null
          source: string | null
          status: string | null
          type: string
          unsubscribe_token: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          ai_email_content?: string | null
          ai_email_subject?: string | null
          ai_invitation_draft?: string | null
          business_name?: string | null
          category?: string | null
          city?: string | null
          consent?: boolean | null
          created_at?: string | null
          email: string
          email_sent_at?: string | null
          error?: string | null
          event_type?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          source?: string | null
          status?: string | null
          type: string
          unsubscribe_token?: string
          website?: string | null
        }
        Update: {
          ai_email_content?: string | null
          ai_email_subject?: string | null
          ai_invitation_draft?: string | null
          business_name?: string | null
          category?: string | null
          city?: string | null
          consent?: boolean | null
          created_at?: string | null
          email?: string
          email_sent_at?: string | null
          error?: string | null
          event_type?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          source?: string | null
          status?: string | null
          type?: string
          unsubscribe_token?: string
          website?: string | null
        }
        Relationships: []
      }
      outreach_runtime_state: {
        Row: {
          id: boolean
          lease_id: string | null
          lease_until: string | null
          paused_at: string | null
          paused_reason: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          lease_id?: string | null
          lease_until?: string | null
          paused_at?: string | null
          paused_reason?: string | null
        }
        Update: {
          id?: boolean
          lease_id?: string | null
          lease_until?: string | null
          paused_at?: string | null
          paused_reason?: string | null
        }
        Relationships: []
      }
      partner_accounts: {
        Row: {
          created_at: string
          is_partner: boolean
          partner_brand_name: string | null
          premium_credits: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          is_partner?: boolean
          partner_brand_name?: string | null
          premium_credits?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          is_partner?: boolean
          partner_brand_name?: string | null
          premium_credits?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_commissions: {
        Row: {
          amount: number
          approved_at: string | null
          base_amount: number
          buyer_user_id: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          created_at: string
          hold_until: string
          id: string
          needs_review: boolean
          order_no: number
          paid_out_at: string | null
          partner_id: string
          payout_reference: string | null
          plan: string
          purchase_id: string | null
          rate: number
          review_reason: string | null
          source: string
          status: string
          tier: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          approved_at?: string | null
          base_amount: number
          buyer_user_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          hold_until: string
          id?: string
          needs_review?: boolean
          order_no?: never
          paid_out_at?: string | null
          partner_id: string
          payout_reference?: string | null
          plan: string
          purchase_id?: string | null
          rate: number
          review_reason?: string | null
          source: string
          status?: string
          tier?: number
        }
        Update: {
          amount?: number
          approved_at?: string | null
          base_amount?: number
          buyer_user_id?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          hold_until?: string
          id?: string
          needs_review?: boolean
          order_no?: never
          paid_out_at?: string | null
          partner_id?: string
          payout_reference?: string | null
          plan?: string
          purchase_id?: string | null
          rate?: number
          review_reason?: string | null
          source?: string
          status?: string
          tier?: number
        }
        Relationships: [
          {
            foreignKeyName: "partner_commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_commissions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "event_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_credit_uses: {
        Row: {
          client_email: string | null
          client_user_id: string
          id: string
          partner_user_id: string
          purchase_id: string | null
          used_at: string
        }
        ComputedFields: never
        Insert: {
          client_email?: string | null
          client_user_id: string
          id?: string
          partner_user_id: string
          purchase_id?: string | null
          used_at?: string
        }
        Update: {
          client_email?: string | null
          client_user_id?: string
          id?: string
          partner_user_id?: string
          purchase_id?: string | null
          used_at?: string
        }
        Relationships: []
      }
      partner_orders: {
        Row: {
          afm: string
          approved_at: string | null
          approved_by: string | null
          company_name: string
          created_at: string
          credits_amount: number
          doy: string
          email: string
          id: string
          package_name: string
          payment_method: string
          phone: string
          status: string
          total_price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          afm: string
          approved_at?: string | null
          approved_by?: string | null
          company_name: string
          created_at?: string
          credits_amount: number
          doy: string
          email: string
          id?: string
          package_name: string
          payment_method: string
          phone: string
          status?: string
          total_price: number
          user_id: string
        }
        Update: {
          afm?: string
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string
          created_at?: string
          credits_amount?: number
          doy?: string
          email?: string
          id?: string
          package_name?: string
          payment_method?: string
          phone?: string
          status?: string
          total_price?: number
          user_id?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          business_name: string
          code: string
          commission_rate: number | null
          contact_name: string
          created_at: string
          email: string
          id: string
          instagram: string | null
          payout_iban: string | null
          phone: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          service_type: string
          source: string
          sponsor_partner_id: string | null
          sponsor_set_at: string | null
          status: string
          terms_accepted_at: string
          user_id: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          code: string
          commission_rate?: number | null
          contact_name: string
          created_at?: string
          email: string
          id?: string
          instagram?: string | null
          payout_iban?: string | null
          phone: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          service_type: string
          source?: string
          sponsor_partner_id?: string | null
          sponsor_set_at?: string | null
          status?: string
          terms_accepted_at: string
          user_id?: string | null
          website?: string | null
        }
        Update: {
          business_name?: string
          code?: string
          commission_rate?: number | null
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          instagram?: string | null
          payout_iban?: string | null
          phone?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          service_type?: string
          source?: string
          sponsor_partner_id?: string | null
          sponsor_set_at?: string | null
          status?: string
          terms_accepted_at?: string
          user_id?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partners_sponsor_partner_id_fkey"
            columns: ["sponsor_partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_streams: {
        Row: {
          created_at: string
          slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          slug?: string
          user_id?: string
        }
        Relationships: []
      }
      pricing_config: {
        Row: {
          basic_lps_bundle_price: number
          early_bird_limit: number
          id: number
          live_photo_stream_bump_price: number
          live_photo_stream_price: number
          offer_mode: string
          premium_early: number
          premium_regular: number
          standard_early: number
          standard_regular: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          basic_lps_bundle_price?: number
          early_bird_limit?: number
          id?: number
          live_photo_stream_bump_price?: number
          live_photo_stream_price?: number
          offer_mode?: string
          premium_early?: number
          premium_regular?: number
          standard_early?: number
          standard_regular?: number
          updated_at?: string
        }
        Update: {
          basic_lps_bundle_price?: number
          early_bird_limit?: number
          id?: number
          live_photo_stream_bump_price?: number
          live_photo_stream_price?: number
          offer_mode?: string
          premium_early?: number
          premium_regular?: number
          standard_early?: number
          standard_regular?: number
          updated_at?: string
        }
        Relationships: []
      }
      printable_files: {
        Row: {
          product: string
          storage_path: string
          uploaded_at: string
        }
        ComputedFields: never
        Insert: {
          product: string
          storage_path: string
          uploaded_at?: string
        }
        Update: {
          product?: string
          storage_path?: string
          uploaded_at?: string
        }
        Relationships: []
      }
      printable_orders: {
        Row: {
          amount: number
          consent_at: string
          consent_lang: string
          created_at: string
          currency: string
          id: string
          immediate_access_consent: boolean
          paid_at: string | null
          product: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          consent_at?: string
          consent_lang?: string
          created_at?: string
          currency?: string
          id?: string
          immediate_access_consent: boolean
          paid_at?: string | null
          product: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          consent_at?: string
          consent_lang?: string
          created_at?: string
          currency?: string
          id?: string
          immediate_access_consent?: boolean
          paid_at?: string | null
          product?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      professional_email_deliveries: {
        Row: {
          campaign: string
          commission_id: string | null
          created_at: string
          id: string
          provider_id: string | null
          recipient_user_id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          commission_id?: string | null
          created_at?: string
          id?: string
          provider_id?: string | null
          recipient_user_id: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          campaign?: string
          commission_id?: string | null
          created_at?: string
          id?: string
          provider_id?: string | null
          recipient_user_id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_email_deliveries_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: false
            referencedRelation: "partner_commissions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          signup_notified_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          signup_notified_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          signup_notified_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      promo_redemptions: {
        Row: {
          code: string
          created_at: string
          id: string
          partner_id: string | null
          purchase_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          partner_id?: string | null
          purchase_id?: string | null
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          partner_id?: string | null
          purchase_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      purchase_referrals: {
        Row: {
          created_at: string
          partner_id: string
          purchase_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          partner_id: string
          purchase_id: string
          source: string
        }
        Update: {
          created_at?: string
          partner_id?: string
          purchase_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_referrals_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_referrals_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: true
            referencedRelation: "event_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          offer_amount: number | null
          quote_id: string
          sender: string
          sender_user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          kind?: string
          offer_amount?: number | null
          quote_id: string
          sender: string
          sender_user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          offer_amount?: number | null
          quote_id?: string
          sender?: string
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_messages_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_requests: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          event_date: string | null
          guests: number | null
          id: string
          kind: string
          message: string
          offer_amount: number | null
          replied_at: string | null
          reply: string | null
          status: string
          user_id: string
          vendor_id: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          event_date?: string | null
          guests?: number | null
          id?: string
          kind?: string
          message: string
          offer_amount?: number | null
          replied_at?: string | null
          reply?: string | null
          status?: string
          user_id: string
          vendor_id: string
          vendor_name: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          event_date?: string | null
          guests?: number | null
          id?: string
          kind?: string
          message?: string
          offer_amount?: number | null
          replied_at?: string | null
          reply?: string | null
          status?: string
          user_id?: string
          vendor_id?: string
          vendor_name?: string
        }
        Relationships: []
      }
      referral_attributions: {
        Row: {
          claimed_at: string
          partner_id: string
          seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          partner_id: string
          seen_at: string
          user_id: string
        }
        Update: {
          claimed_at?: string
          partner_id?: string
          seen_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_attributions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_clicks: {
        Row: {
          created_at: string
          id: number
          partner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          partner_id: string
        }
        Update: {
          created_at?: string
          id?: never
          partner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_clicks_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_settings: {
        Row: {
          attribution_window_days: number
          commission_base: string
          commission_rate: number
          hold_days: number
          id: number
          min_payout: number
          team_months: number
          team_rate: number
          updated_at: string
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          attribution_window_days?: number
          commission_base?: string
          commission_rate?: number
          hold_days?: number
          id?: number
          min_payout?: number
          team_months?: number
          team_rate?: number
          updated_at?: string
          vat_rate?: number
        }
        Update: {
          attribution_window_days?: number
          commission_base?: string
          commission_rate?: number
          hold_days?: number
          id?: number
          min_payout?: number
          team_months?: number
          team_rate?: number
          updated_at?: string
          vat_rate?: number
        }
        Relationships: []
      }
      sales_b2b_contacts: {
        Row: {
          business_name: string
          category: string | null
          city: string | null
          created_at: string
          id: string
          note: string | null
          stage: string
          updated_at: string
          vendor_profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          category?: string | null
          city?: string | null
          created_at?: string
          id?: string
          note?: string | null
          stage?: string
          updated_at?: string
          vendor_profile_id?: string | null
        }
        Update: {
          business_name?: string
          category?: string | null
          city?: string | null
          created_at?: string
          id?: string
          note?: string | null
          stage?: string
          updated_at?: string
          vendor_profile_id?: string | null
        }
        Relationships: []
      }
      sales_logs: {
        Row: {
          approved_at: string | null
          body: string | null
          created_at: string
          dedupe_key: string | null
          id: string
          kind: string
          meta: NonNullable<Json>
          provider_id: string | null
          reason: string | null
          recipient_email: string | null
          recipient_name: string | null
          sent_at: string | null
          status: string
          subject: string | null
          trigger: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          body?: string | null
          created_at?: string
          dedupe_key?: string | null
          id?: string
          kind: string
          meta?: NonNullable<Json>
          provider_id?: string | null
          reason?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          sent_at?: string | null
          status: string
          subject?: string | null
          trigger?: string | null
          user_id?: string | null
        }
        Update: {
          approved_at?: string | null
          body?: string | null
          created_at?: string
          dedupe_key?: string | null
          id?: string
          kind?: string
          meta?: NonNullable<Json>
          provider_id?: string | null
          reason?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          sent_at?: string | null
          status?: string
          subject?: string | null
          trigger?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sales_settings: {
        Row: {
          autopilot: boolean
          daily_cap: number
          id: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          autopilot?: boolean
          daily_cap?: number
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          autopilot?: boolean
          daily_cap?: number
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      site_reviews: {
        Row: {
          admin_note: string | null
          approved_at: string | null
          author_name: string
          body: string
          created_at: string
          event_type: string
          id: string
          ip_hash: string | null
          rating: number
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          approved_at?: string | null
          author_name: string
          body: string
          created_at?: string
          event_type?: string
          id?: string
          ip_hash?: string | null
          rating: number
          status?: string
        }
        Update: {
          admin_note?: string | null
          approved_at?: string | null
          author_name?: string
          body?: string
          created_at?: string
          event_type?: string
          id?: string
          ip_hash?: string | null
          rating?: number
          status?: string
        }
        Relationships: []
      }
      site_visits: {
        Row: {
          created_at: string
          id: string
          landing_path: string
          referrer_host: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          landing_path: string
          referrer_host?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          landing_path?: string
          referrer_host?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendor_application_limits: {
        Row: {
          attempts: number
          key_hash: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key_hash: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      vendor_applications: {
        Row: {
          ai_email_content: string | null
          business_name: string
          category: string
          city: string
          created_at: string
          description: string
          email: string | null
          email_sent_at: string | null
          id: string
          instagram: string | null
          outreach_status: string | null
          phone: string | null
          price_from: number | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source: string
          status: string
          user_id: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          ai_email_content?: string | null
          business_name: string
          category: string
          city: string
          created_at?: string
          description: string
          email?: string | null
          email_sent_at?: string | null
          id?: string
          instagram?: string | null
          outreach_status?: string | null
          phone?: string | null
          price_from?: number | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          status?: string
          user_id?: string | null
          website?: string | null
        }
        Update: {
          ai_email_content?: string | null
          business_name?: string
          category?: string
          city?: string
          created_at?: string
          description?: string
          email?: string | null
          email_sent_at?: string | null
          id?: string
          instagram?: string | null
          outreach_status?: string | null
          phone?: string | null
          price_from?: number | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          status?: string
          user_id?: string | null
          website?: string | null
        }
        Relationships: []
      }
      vendor_pro_orders: {
        Row: {
          amount: number
          created_at: string
          id: string
          paid_at: string | null
          period: string
          status: string
          user_id: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          paid_at?: string | null
          period: string
          status?: string
          user_id: string
          vendor_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          paid_at?: string | null
          period?: string
          status?: string
          user_id?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_pro_orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_profiles: {
        Row: {
          application_id: string | null
          approved: boolean
          business_name: string
          categories: string[]
          category: string
          city: string
          created_at: string
          description: string
          email: string | null
          founding_partner_awarded_at: string | null
          founding_partner_considered: boolean
          founding_partner_until: string | null
          id: string
          logo_path: string | null
          media_approved: boolean
          packages: string | null
          phone: string | null
          photo_paths: string[]
          portfolio_url: string | null
          price_from: number | null
          pro_until: string | null
          published_at: string | null
          social_url: string | null
          updated_at: string
          user_id: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          approved?: boolean
          business_name: string
          categories?: string[]
          category?: string
          city?: string
          created_at?: string
          description?: string
          email?: string | null
          founding_partner_awarded_at?: string | null
          founding_partner_considered?: boolean
          founding_partner_until?: string | null
          id?: string
          logo_path?: string | null
          media_approved?: boolean
          packages?: string | null
          phone?: string | null
          photo_paths?: string[]
          portfolio_url?: string | null
          price_from?: number | null
          pro_until?: string | null
          published_at?: string | null
          social_url?: string | null
          updated_at?: string
          user_id?: string | null
          website?: string | null
        }
        Update: {
          application_id?: string | null
          approved?: boolean
          business_name?: string
          categories?: string[]
          category?: string
          city?: string
          created_at?: string
          description?: string
          email?: string | null
          founding_partner_awarded_at?: string | null
          founding_partner_considered?: boolean
          founding_partner_until?: string | null
          id?: string
          logo_path?: string | null
          media_approved?: boolean
          packages?: string | null
          phone?: string | null
          photo_paths?: string[]
          portfolio_url?: string | null
          price_from?: number | null
          pro_until?: string | null
          published_at?: string | null
          social_url?: string | null
          updated_at?: string
          user_id?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_profiles_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "vendor_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_guests: {
        Row: {
          attending: boolean | null
          checked_in: boolean
          companions: string | null
          created_at: string
          diet: string | null
          id: string
          meal: string | null
          name: string
          party_size: number
          responded_at: string | null
          table_no: number | null
          thanked: boolean
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attending?: boolean | null
          checked_in?: boolean
          companions?: string | null
          created_at?: string
          diet?: string | null
          id?: string
          meal?: string | null
          name: string
          party_size?: number
          responded_at?: string | null
          table_no?: number | null
          thanked?: boolean
          token: string
          user_id: string
        }
        Update: {
          attending?: boolean | null
          checked_in?: boolean
          companions?: string | null
          created_at?: string
          diet?: string | null
          id?: string
          meal?: string | null
          name?: string
          party_size?: number
          responded_at?: string | null
          table_no?: number | null
          thanked?: boolean
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      wedding_invitations: {
        Row: {
          accent_color: string | null
          ceremony: string | null
          created_at: string | null
          default_lang: string | null
          event_date: string | null
          event_starts_at: string | null
          event_time: string | null
          message: string | null
          names: string
          palette_id: string | null
          photo: string | null
          photo_position: string
          reception: string | null
          region: string | null
          reminder_48h_sent_at: string | null
          reminder_sent_at: string | null
          rsvp_deadline: string | null
          theme: string
          theme_id: string | null
          travel_info: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          ceremony?: string | null
          created_at?: string | null
          default_lang?: string | null
          event_date?: string | null
          event_starts_at?: string | null
          event_time?: string | null
          message?: string | null
          names?: string
          palette_id?: string | null
          photo?: string | null
          photo_position?: string
          reception?: string | null
          region?: string | null
          reminder_48h_sent_at?: string | null
          reminder_sent_at?: string | null
          rsvp_deadline?: string | null
          theme?: string
          theme_id?: string | null
          travel_info?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accent_color?: string | null
          ceremony?: string | null
          created_at?: string | null
          default_lang?: string | null
          event_date?: string | null
          event_starts_at?: string | null
          event_time?: string | null
          message?: string | null
          names?: string
          palette_id?: string | null
          photo?: string | null
          photo_position?: string
          reception?: string | null
          region?: string | null
          reminder_48h_sent_at?: string | null
          reminder_sent_at?: string | null
          rsvp_deadline?: string | null
          theme?: string
          theme_id?: string | null
          travel_info?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wedding_logistics: {
        Row: {
          discount_code: string | null
          hotels: string | null
          shuttle: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          discount_code?: string | null
          hotels?: string | null
          shuttle?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          discount_code?: string | null
          hotels?: string | null
          shuttle?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wedding_registry: {
        Row: {
          iban: string | null
          iris: string | null
          note: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          iban?: string | null
          iris?: string | null
          note?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          iban?: string | null
          iris?: string | null
          note?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wedding_songs: {
        Row: {
          artist: string
          created_at: string
          id: string
          list_kind: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          artist?: string
          created_at?: string
          id?: string
          list_kind?: string
          title: string
          user_id: string
        }
        Update: {
          artist?: string
          created_at?: string
          id?: string
          list_kind?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      wedding_timeline: {
        Row: {
          created_at: string
          id: string
          position: number
          time: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          position?: number
          time?: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          time?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      invitations_due_48h: {
        Row: {
          accent_color: string | null
          ceremony: string | null
          default_lang: string | null
          event_date: string | null
          event_starts_at: string | null
          event_time: string | null
          message: string | null
          names: string | null
          palette_id: string | null
          photo: string | null
          reception: string | null
          region: string | null
          reminder_48h_sent_at: string | null
          rsvp_deadline: string | null
          theme: string | null
          theme_id: string | null
          travel_info: Json | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          ceremony?: string | null
          default_lang?: string | null
          event_date?: string | null
          event_starts_at?: string | null
          event_time?: string | null
          message?: string | null
          names?: string | null
          palette_id?: string | null
          photo?: string | null
          reception?: string | null
          region?: string | null
          reminder_48h_sent_at?: string | null
          rsvp_deadline?: string | null
          theme?: string | null
          theme_id?: string | null
          travel_info?: Json | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          accent_color?: string | null
          ceremony?: string | null
          default_lang?: string | null
          event_date?: string | null
          event_starts_at?: string | null
          event_time?: string | null
          message?: string | null
          names?: string | null
          palette_id?: string | null
          photo?: string | null
          reception?: string | null
          region?: string | null
          reminder_48h_sent_at?: string | null
          rsvp_deadline?: string | null
          theme?: string | null
          theme_id?: string | null
          travel_info?: Json | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_abandoned_checkouts: {
        Args: Record<PropertyKey, never>
        Returns: {
          addon_photo_stream: boolean
          amount: number
          bundle: string
          coupon_code: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
          plan: string
          user_id: string
        }[]
      }
      admin_funnel_stats: { Args: { _since: string }; Returns: Json }
      admin_unpaid_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          event_type: string
          full_name: string
          has_consent: boolean
          last_activity_at: string
          signed_up_at: string
          unsubscribe_token: string
          user_id: string
        }[]
      }
      allocate_creator_vip: {
        Args: { _admin: string; _partner_id: string }
        Returns: string
      }
      approve_due_partner_commissions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      approve_partner_order: { Args: { _order_id: string }; Returns: number }
      cancel_partner_commission: {
        Args: { _purchase_id: string; _reason: string }
        Returns: undefined
      }
      claim_customer_email_run: { Args: { _lease: string }; Returns: boolean }
      claim_outreach_execution: { Args: { _lease: string }; Returns: boolean }
      claim_professional_email: { Args: { _id: string }; Returns: boolean }
      claim_published_vendor: { Args: { _user_id: string }; Returns: boolean }
      consume_advisor_limit: { Args: { _key: string }; Returns: boolean }
      consume_vendor_application_limit: {
        Args: { _key: string }
        Returns: boolean
      }
      coupon_context: { Args: { _code: string }; Returns: Json }
      create_addon_order: {
        Args: { _parent?: string; _product: string; _user_id: string }
        Returns: {
          addon_photo_stream: boolean
          amount: number
          base_amount: number | null
          bundle: string | null
          coupon_code: string | null
          created_at: string
          currency: string
          discount_amount: number
          environment: string
          id: string
          iris_declared_at: string | null
          is_early_bird: boolean
          paddle_transaction_id: string | null
          paid_at: string | null
          parent_purchase_id: string | null
          plan: string
          price_id: string | null
          price_set_at: string | null
          reserved_until: string | null
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "event_purchases"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_partner_commission: {
        Args: { _purchase_id: string }
        Returns: string
      }
      create_plan_order: {
        Args: { _plan: string; _user_id: string }
        Returns: {
          addon_photo_stream: boolean
          amount: number
          base_amount: number | null
          bundle: string | null
          coupon_code: string | null
          created_at: string
          currency: string
          discount_amount: number
          environment: string
          id: string
          iris_declared_at: string | null
          is_early_bird: boolean
          paddle_transaction_id: string | null
          paid_at: string | null
          parent_purchase_id: string | null
          plan: string
          price_id: string | null
          price_set_at: string | null
          reserved_until: string | null
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "event_purchases"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_printable_order: {
        Args: { _consent: boolean; _lang: string; _product: string }
        Returns: {
          amount: number
          consent_at: string
          consent_lang: string
          created_at: string
          currency: string
          id: string
          immediate_access_consent: boolean
          paid_at: string | null
          product: string
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "printable_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      early_bird_remaining: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      early_bird_taken: { Args: Record<PropertyKey, never>; Returns: number }
      get_guestbook_entries: {
        Args: { _event_slug: string }
        Returns: {
          author_name: string
          created_at: string
          id: string
          message: string
          photo_path: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      mark_guest_limit_reached: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      photo_stream_is_active: { Args: { _slug: string }; Returns: boolean }
      prepare_professional_emails: {
        Args: { _blog: boolean; _names: string[]; _week: number }
        Returns: undefined
      }
      redeem_creator_vip: {
        Args: { _code: string; _feedback: string; _user_id: string }
        Returns: Json
      }
      redeem_vip30: { Args: { _user_id: string }; Returns: Json }
      release_outreach_execution: {
        Args: { _lease: string; _pause?: string }
        Returns: undefined
      }
      sales_couple_signals: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          full_name: string
          guest_count: number
          invitation_at: string
          invitation_names: string
          pending_order: boolean
          user_id: string
        }[]
      }
      set_partner_brand: { Args: { _name: string }; Returns: undefined }
      submit_site_review: {
        Args: {
          _author_name: string
          _body: string
          _event_type: string
          _ip_hash?: string
          _rating: number
        }
        Returns: string
      }
      use_partner_credit: { Args: { _client_email: string }; Returns: string }
      user_can_add_guest: { Args: { _user_id: string }; Returns: boolean }
      user_has_paid_plan: { Args: { _user_id: string }; Returns: boolean }
      vip30_seats_left: { Args: Record<PropertyKey, never>; Returns: number }
    }
    Enums: {
      app_role: "user" | "vendor" | "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["user", "vendor", "admin"],
    },
  },
} as const
