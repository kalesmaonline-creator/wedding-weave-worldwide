// Browser-safe rules of the two-level partner team. The database (create_partner_commission) applies the same
// rates to real paid orders; these helpers only explain the split with examples and keep the copy honest.
import { COMMISSION_RATE } from "@/lib/commission";

/** Own referral of a couple: share of the package price without VAT. */
export const DIRECT_PACKAGE_RATE = 0.2;
/** Team bonus for the person who invited the partner: share of the package price without VAT. */
export const TEAM_PACKAGE_RATE = 0.05;
/** Own referral of a professional: share of Kalesma's booking fee. */
export const DIRECT_BOOKING_SHARE = 0.3;
/** Team bonus on a booking: share of Kalesma's booking fee. */
export const TEAM_BOOKING_SHARE = 0.1;
/** The team bonus counts for this many months after the member joined the team. */
export const TEAM_MONTHS = 12;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Someone with at least one approved member in their team is a team leader. */
export function teamLevel(approvedMembers: number): "member" | "leader" {
  return approvedMembers > 0 ? "leader" : "member";
}

/** Split of a paid package (price without VAT). The team bonus is paid on top, never taken from the member. */
export function splitPackage(netPrice: number, hasTeamLeader = true) {
  const direct = r2(netPrice * DIRECT_PACKAGE_RATE);
  const team = hasTeamLeader ? r2(netPrice * TEAM_PACKAGE_RATE) : 0;
  return { direct, team, kalesma: r2(netPrice - direct - team) };
}

/** Split of Kalesma's 5% fee on a confirmed booking. Nothing is owed until the couple's booking is confirmed. */
export function splitBooking(bookingAmount: number, hasTeamLeader = true) {
  const fee = r2(bookingAmount * COMMISSION_RATE);
  const direct = r2(fee * DIRECT_BOOKING_SHARE);
  const team = hasTeamLeader ? r2(fee * TEAM_BOOKING_SHARE) : 0;
  return { fee, direct, team, kalesma: r2(fee - direct - team) };
}
