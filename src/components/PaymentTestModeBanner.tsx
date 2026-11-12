const clientToken = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;

/** Shown only in test mode (preview). Live builds without a token simply hide card payments. */
export function PaymentTestModeBanner() {
  if (!clientToken?.startsWith("pk_test_")) return null;
  return (
    <div className="w-full border-b border-gold/40 bg-card px-4 py-2 text-center text-sm text-foreground">
      Δοκιμαστική λειτουργία: οι πληρωμές με κάρτα στην προεπισκόπηση δεν χρεώνουν αληθινά χρήματα.
    </div>
  );
}
