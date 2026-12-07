/** Owner's bank details shown to couples at payment time (public by nature). */
export const PAYEE = {
  name: "ΑΓΓΕΛΙΚΗ ΚΑΡΒΕΛΑ",
  iban: "GR9601102910000029161168330",
  iris: "6934489451",
  paypalMe: "kalesmaonline",
} as const;

/** Saved PayPal payment pages for the fixed package prices (EUR). Opens PayPal's own page; nothing is stored here. */
const PACKAGE_LINKS: Record<number, string> = {
  29: "https://www.paypal.com/ncp/payment/M38CWKMKDKK9C", // Live Photo Stream
  69: "https://www.paypal.com/ncp/payment/8V2G5NMULBTJC", // Basic + Live Photo Stream
  119: "https://www.paypal.com/ncp/payment/47TLTP3398QMA", // Premium
  59: "https://www.paypal.com/ncp/payment/Z58R4KBFYLUB4", // Standard
};

/** Fixed package price -> saved PayPal payment page; any other amount (discounts, regular prices, bump) -> PayPal.me with that exact amount. */
export const paypalUrl = (amount: number): string =>
  PACKAGE_LINKS[amount] ?? `https://www.paypal.me/${PAYEE.paypalMe}/${amount.toFixed(2)}EUR`;
