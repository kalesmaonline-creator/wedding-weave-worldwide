import { describe, expect, it } from "vitest";
import { splitBooking, splitPackage } from "@/lib/team-referral";

describe("direct partner referrals only", () => {
  it("keeps 30% of Kalesma's 5% booking fee for the direct referrer", () => {
    expect(splitBooking(2000)).toEqual({ fee: 100, direct: 30, kalesma: 70 });
  });
  it("keeps 20% of the net package price for the direct referrer", () => {
    expect(splitPackage(95.97)).toEqual({ direct: 19.19, kalesma: 76.78 });
  });
  it("allocates no second-level bonus on either kind of sale", () => {
    expect(splitBooking(2000)).not.toHaveProperty("team");
    expect(splitPackage(95.97)).not.toHaveProperty("team");
  });
  it("no paying customer means no commission", () => {
    expect(splitBooking(0)).toEqual({ fee: 0, direct: 0, kalesma: 0 });
    expect(splitPackage(0)).toEqual({ direct: 0, kalesma: 0 });
  });
});
