import { z } from "zod";

const optionalUrl = z.string().trim().max(200).refine((v) => !v || /^https?:\/\//i.test(v) && URL.canParse(v));
export const vendorApplicationSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  // Multi-category: at least 1, at most 5 categories.
  categories: z.array(z.string().trim().min(1).max(120)).min(1).max(5),
  city: z.string().trim().min(1).max(80),
  description: z.string().trim().min(20).max(2000),
  email: z.string().trim().email().max(255).transform((v) => v.toLowerCase()),
  phone: z.string().trim().max(30),
  website: optionalUrl,
  instagram: z.string().trim().max(200),
  priceFrom: z.number().finite().min(0).max(99999999).optional(),
  contact: z.string().max(0),
  // Optional: also join the partner (referral) programme. Independent of the vendor listing.
  joinPartner: z.boolean().optional(),
});