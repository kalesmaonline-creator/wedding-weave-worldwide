/** Owner's bank details shown to couples at payment time (public by nature). */
export const PAYEE = {
  name: "ΑΓΓΕΛΙΚΗ ΚΑΡΒΕΛΑ",
  iban: "GR9601102910000029161168330",
  iris: "6934489451",
  paypalMe: "kalesmaonline",
} as const;

/** PayPal.me link with the amount filled in (EUR). Opens PayPal's own page; nothing is stored here. */
export const paypalUrl = (amount: number): string => `https://www.paypal.me/${PAYEE.paypalMe}/${amount.toFixed(2)}EUR`;
