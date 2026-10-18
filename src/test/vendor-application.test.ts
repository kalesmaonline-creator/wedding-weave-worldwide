import { describe, expect, it } from "vitest";
import { vendorApplicationSchema } from "@/lib/vendor-application-schema";

const application = { businessName: "Δοκιμή", category: "Φωτογράφοι", city: "Πάτρα", description: "Περιγραφή επαγγελματικών υπηρεσιών φωτογράφισης.", email: "vendor@example.com", phone: "", website: "", instagram: "", contact: "" };
describe("Public vendor applications", () => {
  it("accepts an application without a signed-in user", () => {
    expect(vendorApplicationSchema.safeParse(application).success).toBe(true);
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