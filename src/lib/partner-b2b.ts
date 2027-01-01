/** B2B wholesale credit packages. Prices live here ONLY: the server re-reads them, the client never sends a price. */
export type PartnerPackageKey = "starter" | "pro" | "agency";

export const PARTNER_PACKAGES: Array<{
  key: PartnerPackageKey; name: string; credits: number; price: number; perEvent: number; saving: string; badge?: string;
}> = [
  { key: "starter", name: "Partner Starter", credits: 5, price: 395, perEvent: 79, saving: "Όφελος 200€" },
  { key: "pro", name: "Partner Pro", credits: 15, price: 990, perEvent: 66, saving: "Όφελος 795€", badge: "Πιο Δημοφιλές" },
  { key: "agency", name: "Agency / Κτήμα", credits: 30, price: 1770, perEvent: 59, saving: "Έκπτωση 50%" },
];

export const PARTNER_PAYMENT_METHODS = ["IRIS", "Bank Transfer", "PayPal"] as const;
export type PartnerPaymentMethod = (typeof PARTNER_PAYMENT_METHODS)[number];
export const PARTNER_METHOD_LABEL: Record<PartnerPaymentMethod, string> = { IRIS: "IRIS", "Bank Transfer": "Τραπεζική Κατάθεση", PayPal: "PayPal" };

export type PartnerAccount = { is_partner: boolean; premium_credits: number; partner_brand_name: string | null };
export type PartnerOrderRow = {
  id: string; user_id: string; package_name: string; credits_amount: number; total_price: number; company_name: string;
  afm: string; doy: string; email: string; phone: string; payment_method: string; status: "pending" | "approved"; created_at: string;
};
