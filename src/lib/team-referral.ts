// Browser-safe direct referral examples. No second-level bonuses are offered.
import { COMMISSION_RATE } from "@/lib/commission";

export const DIRECT_PACKAGE_RATE = 0.2;
export const DIRECT_BOOKING_SHARE = 0.3;
const r2 = (n: number) => Math.round(n * 100) / 100;

export function splitPackage(netPrice: number) {
  const direct = r2(netPrice * DIRECT_PACKAGE_RATE);
  return { direct, kalesma: r2(netPrice - direct) };
}

export function splitBooking(bookingAmount: number) {
  const fee = r2(bookingAmount * COMMISSION_RATE);
  const direct = r2(fee * DIRECT_BOOKING_SHARE);
  return { fee, direct, kalesma: r2(fee - direct) };
}
