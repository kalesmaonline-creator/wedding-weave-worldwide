/**
 * Live Photo Stream add-on, its order bump and the "Basic + Live Photo Stream" bundle.
 * Browser-safe: plain data, pure helpers and el/en/it copy. Prices shown here are only for display;
 * the amount of every order is locked on the server from pricing_config (create_addon_order).
 */
import type { Lang } from "@/lib/i18n";

/**
 * Master switch for selling the Live Photo Stream. Keep it false until the guest album (upload, storage,
 * QR and live screen) is built and tested: nobody should pay for something that is not delivered yet.
 */
export const LPS_SALES_ENABLED = false;

export type AddonProduct = "live_photo_stream" | "basic_lps";
export type AddonPrices = { standalone: number; bump: number; bundle: number };

/** Used only when pricing_config cannot be read; matches its column defaults. */
export const ADDON_FALLBACK: AddonPrices = { standalone: 29, bump: 19, bundle: 69 };

/** pricing_config stays the source of truth: the bundle is offered only while it costs more than Basic alone. */
export function bundleAvailable(basicPrice: number, bundlePrice: number): boolean {
  return Number.isFinite(basicPrice) && Number.isFinite(bundlePrice) && bundlePrice > basicPrice;
}

/** Order total = plan amount (after its own coupon/partner discount) + the bump at its fixed price. */
export function orderTotal(planAmount: number, bumpAmount: number | null | undefined): number {
  return Math.round((planAmount + (bumpAmount ?? 0)) * 100) / 100;
}

/** Name of what a purchase row sells, for admin lists and payment emails. */
export function productLabel(plan: string, isBump = false): string {
  if (plan === "live_photo_stream") return isBump ? "Live Photo Stream (προσθήκη)" : "Live Photo Stream";
  if (plan === "basic_lps") return "Basic + Live Photo Stream";
  if (plan === "standard") return "Basic";
  if (plan === "premium") return "Premium";
  return plan;
}

type Copy = {
  name: string;
  desc: string;
  inPremium: string;
  addonCta: string;
  addonNote: string;
  bundleTitle: string;
  bundleDesc: string;
  bundleCta: string;
  bump: string;
  bumpSub: string;
  alreadyIncluded: string;
  bundleUnavailable: string;
  guestsLockedSub: string;
  guestsBuy: string;
  guestsSub: string;
  openAlbum: string;
  liveScreen: string;
  copyLink: string;
  copied: string;
  print: string;
  qrAlt: string;
  liveTitle: string;
  liveEmpty: string;
  liveScan: string;
  fullscreen: string;
};

export const PHOTO_STREAM_COPY: Record<Lang, Copy> = {
  el: {
    name: "Live Photo Stream",
    desc: "Οι καλεσμένοι σκανάρουν το QR στο τραπέζι και ανεβάζουν φωτογραφίες και ευχές σε κοινό άλμπουμ, χωρίς εφαρμογή, με ζωντανή προβολή σε οθόνη.",
    inPremium: "Περιλαμβάνεται ήδη στο Premium.",
    addonCta: "Προσθήκη Live Photo Stream",
    addonNote: "Προσθήκη, εφάπαξ ανά εκδήλωση",
    bundleTitle: "Basic + Live Photo Stream",
    bundleDesc: "Όλα του Basic μαζί με το Live Photo Stream, σε μία τιμή.",
    bundleCta: "Επιλογή πακέτου",
    bump: "Προσθέστε το Live Photo Stream με +{price}",
    bumpSub: "Φωτογραφίες καλεσμένων με QR στο τραπέζι. Οι κωδικοί έκπτωσης ισχύουν μόνο για το πακέτο.",
    alreadyIncluded: "Το Live Photo Stream περιλαμβάνεται ήδη στον λογαριασμό σας.",
    bundleUnavailable: "Το πακέτο δεν είναι διαθέσιμο αυτή τη στιγμή.",
    guestsLockedSub: "Οι καλεσμένοι μοιράζονται τις φωτογραφίες της βραδιάς σε ένα κοινό άλμπουμ: σκανάρουν το QR στο τραπέζι, χωρίς εφαρμογή, και τις βλέπετε ζωντανά σε οθόνη.",
    guestsBuy: "Προσθήκη με {price}",
    guestsSub: "Τυπώστε το QR και βάλτε το στα τραπέζια. Οι καλεσμένοι ανεβάζουν φωτογραφίες και ευχές από το κινητό τους.",
    openAlbum: "Άνοιγμα άλμπουμ",
    liveScreen: "Ζωντανή προβολή σε οθόνη",
    copyLink: "Αντιγραφή συνδέσμου",
    copied: "Αντιγράφηκε",
    print: "Εκτύπωση QR",
    qrAlt: "QR για το άλμπουμ φωτογραφιών",
    liveTitle: "Φωτογραφίες της βραδιάς",
    liveEmpty: "Σκανάρετε το QR και ανεβάστε την πρώτη φωτογραφία.",
    liveScan: "Σκανάρετε για να ανεβάσετε φωτογραφίες",
    fullscreen: "Πλήρης οθόνη",
  },
  en: {
    name: "Live Photo Stream",
    desc: "Guests scan the QR on their table and upload photos and wishes to a shared album, no app needed, shown live on a screen.",
    inPremium: "Already included in Premium.",
    addonCta: "Add Live Photo Stream",
    addonNote: "Add-on, one payment per event",
    bundleTitle: "Basic + Live Photo Stream",
    bundleDesc: "Everything in Basic plus the Live Photo Stream, for one price.",
    bundleCta: "Choose bundle",
    bump: "Add Live Photo Stream for +{price}",
    bumpSub: "Guest photos via a table QR. Discount codes apply to the plan only.",
    alreadyIncluded: "Live Photo Stream is already included in your account.",
    bundleUnavailable: "This bundle is not available right now.",
    guestsLockedSub: "Guests share the photos of the night in one album: they scan the QR on their table, no app needed, and you watch them live on a screen.",
    guestsBuy: "Add for {price}",
    guestsSub: "Print the QR and place it on the tables. Guests upload photos and wishes from their phones.",
    openAlbum: "Open album",
    liveScreen: "Live screen view",
    copyLink: "Copy link",
    copied: "Copied",
    print: "Print QR",
    qrAlt: "QR code for the photo album",
    liveTitle: "Photos of the night",
    liveEmpty: "Scan the QR and upload the first photo.",
    liveScan: "Scan to upload your photos",
    fullscreen: "Full screen",
  },
  it: {
    name: "Live Photo Stream",
    desc: "Gli ospiti scansionano il QR al tavolo e caricano foto e auguri in un album condiviso, senza app, mostrato dal vivo su uno schermo.",
    inPremium: "Già incluso in Premium.",
    addonCta: "Aggiungi Live Photo Stream",
    addonNote: "Extra, un solo pagamento per evento",
    bundleTitle: "Basic + Live Photo Stream",
    bundleDesc: "Tutto di Basic più il Live Photo Stream, a un unico prezzo.",
    bundleCta: "Scegli il pacchetto",
    bump: "Aggiungi Live Photo Stream a +{price}",
    bumpSub: "Foto degli ospiti con QR al tavolo. I codici sconto valgono solo per il pacchetto.",
    alreadyIncluded: "Il Live Photo Stream è già incluso nel tuo account.",
    bundleUnavailable: "Questo pacchetto non è disponibile al momento.",
    guestsLockedSub: "Gli ospiti condividono le foto della serata in un unico album: scansionano il QR al tavolo, senza app, e le vedete dal vivo su uno schermo.",
    guestsBuy: "Aggiungi a {price}",
    guestsSub: "Stampate il QR e mettetelo sui tavoli. Gli ospiti caricano foto e auguri dal cellulare.",
    openAlbum: "Apri l'album",
    liveScreen: "Proiezione dal vivo su schermo",
    copyLink: "Copia link",
    copied: "Copiato",
    print: "Stampa QR",
    qrAlt: "Codice QR per l'album fotografico",
    liveTitle: "Le foto della serata",
    liveEmpty: "Scansionate il QR e caricate la prima foto.",
    liveScan: "Scansiona per caricare le tue foto",
    fullscreen: "Schermo intero",
  },
};
