import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type AppRole = "user" | "vendor" | "admin";
export type ApplicationStatus = "pending" | "approved" | "rejected";
export type BookingStatus = "confirmed" | "cancelled" | "invoiced" | "paid";
export type PlanName = "free" | "standard" | "premium";
export type PurchaseStatus = "pending" | "paid" | "refunded" | "expired";

type Table<T> = { Row: T; Insert: Partial<T>; Update: Partial<T>; Relationships: [] };

export type UserRoleRow = { id: string; user_id: string; role: AppRole; created_at: string };

export type VendorApplicationRow = {
  id: string;
  user_id: string | null;
  source: string;
  instagram: string | null;
  business_name: string;
  category: string;
  city: string;
  description: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  price_from: number | null;
  status: ApplicationStatus;
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
};

export type BookingRow = {
  id: string;
  couple_user_id: string | null;
  vendor_user_id: string | null;
  couple_label: string;
  vendor_name: string;
  category: string;
  event_date: string;
  gross_amount: number;
  commission_rate: number;
  commission_amount: number;
  currency: string;
  status: BookingStatus;
  note: string | null;
  created_by: string;
  created_at: string;
};

export type PurchaseRow = {
  id: string;
  user_id: string;
  plan: PlanName;
  amount: number;
  currency: string;
  status: PurchaseStatus;
  paid_at: string | null;
  created_at: string;
  is_early_bird: boolean;
  reserved_until: string | null;
  price_set_at: string | null;
};

export type OfferMode = "auto" | "force_early" | "force_regular";

export type PricingConfigRow = {
  id: number;
  early_bird_limit: number;
  standard_early: number;
  standard_regular: number;
  premium_early: number;
  premium_regular: number;
  offer_mode: OfferMode;
  updated_at: string;
};

type AdminTables = {
  user_roles: Table<UserRoleRow>;
  vendor_applications: Table<VendorApplicationRow>;
  bookings: Table<BookingRow>;
  event_purchases: Table<PurchaseRow>;
  pricing_config: Table<PricingConfigRow>;
};

type AdminFunctions = {
  has_role: { Args: { _user_id: string; _role: AppRole }; Returns: boolean };
  is_admin: { Args: Record<string, never>; Returns: boolean };
  early_bird_taken: { Args: Record<string, never>; Returns: number };
  early_bird_remaining: { Args: Record<string, never>; Returns: number };
  create_plan_order: { Args: { _user_id: string; _plan: string }; Returns: PurchaseRow };
};

/** The generated Database type only covers tables that exist in the live database yet. */
export type AdminDatabase = Omit<Database, "public"> & {
  public: Omit<Database["public"], "Tables" | "Functions"> & {
    Tables: Database["public"]["Tables"] & AdminTables;
    Functions: Database["public"]["Functions"] & AdminFunctions;
  };
};

export const asAdminDb = (client: SupabaseClient<Database>) =>
  client as unknown as SupabaseClient<AdminDatabase>;
