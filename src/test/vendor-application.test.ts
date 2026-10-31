import { describe, expect, it } from "vitest";
import { vendorApplicationSchema } from "@/lib/vendor-application-schema";

// Multi-category schema: `categories` is now a string[] (min 1, max 5).
// The old single `category` field was replaced in migration 0022.
const application = {
  businessName: "Δοκιμή",
  categories: ["Φωτογράφοι"],
  city: "Πάτρα",
  description: "Περιγραφή επαγγελματικών υπηρεσιών φωτογράφισης.",
  email: "vendor@example.com",
  phone: "",
  website: "",
  instagram: "",
  contact: "",
};

describe("Public vendor applications", () => {
  it("accepts an application without a signed-in user", () => {
    expect(vendorApplicationSchema.safeParse(application).success).toBe(true);
  });

  it("accepts an application with multiple categories", () => {
    const multi = { ...application, categories: ["Κτήματα / Venue", "Catering"] };
    expect(vendorApplicationSchema.safeParse(multi).success).toBe(true);
  });

  it("rejects an application with no categories", () => {
    expect(vendorApplicationSchema.safeParse({ ...application, categories: [] }).success).toBe(false);
  });

  it("rejects an application with more than 5 categories", () => {
    const tooMany = { ...application, categories: ["A", "B", "C", "D", "E", "F"] };
    expect(vendorApplicationSchema.safeParse(tooMany).success).toBe(false);
  });

  it("does not accept caller-supplied ownership or approval", () => {
    const result = vendorApplicationSchema.parse({ ...application, user_id: "someone", status: "approved" });
    expect(result).not.toHaveProperty("user_id");
    expect(result).not.toHaveProperty("status");
  });

  it("rejects an invalid email", () => {
    expect(vendorApplicationSchema.safeParse({ ...application, email: "invalid" }).success).toBe(false);
  });

  it("rejects a filled spam trap", () => {
    expect(vendorApplicationSchema.safeParse({ ...application, contact: "spam" }).success).toBe(false);
  });
});