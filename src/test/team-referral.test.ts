import { describe, expect, it } from "vitest";
import { splitBooking, splitPackage, teamLevel, TEAM_MONTHS } from "@/lib/team-referral";

describe("two-level partner team", () => {
  it("on a 2,000€ booking: 30€ to the member, 10€ to the team leader, 60€ stays with Kalesma", () => {
    expect(splitBooking(2000)).toEqual({ fee: 100, direct: 30, team: 10, kalesma: 60 });
  });
  it("on a 119€ package (95,97€ without VAT): 19,19€ member, 4,80€ team leader", () => {
    expect(splitPackage(95.97)).toEqual({ direct: 19.19, team: 4.8, kalesma: 71.98 });
  });
  it("the member keeps the full share whether or not there is a team leader", () => {
    expect(splitBooking(2000, false).direct).toBe(splitBooking(2000, true).direct);
    expect(splitBooking(2000, false).team).toBe(0);
  });
  it("no customer, no money: a booking or package of 0€ pays nobody", () => {
    expect(splitBooking(0)).toEqual({ fee: 0, direct: 0, team: 0, kalesma: 0 });
    expect(splitPackage(0)).toEqual({ direct: 0, team: 0, kalesma: 0 });
  });
  it("becomes a team leader after bringing one approved member", () => {
    expect(teamLevel(0)).toBe("member");
    expect(teamLevel(1)).toBe("leader");
  });
  it("the team bonus has no time limit", () => {
    expect(TEAM_MONTHS).toBe(Infinity);
  });
});
