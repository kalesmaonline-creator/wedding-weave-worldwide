import type { Lang } from "@/lib/i18n";
export type PhotoPosition = "top" | "center" | "bottom";
export function normalizePhotoPosition(v: unknown): PhotoPosition { return v === "top" || v === "bottom" ? v : "center"; }
export const PHOTO_LIMIT = 900000;
export const PHOTO_COPY = {
  el: { upload: "Φωτογραφία (προαιρετική)", remove: "Αφαίρεση φωτογραφίας", position: "Θέση φωτογραφίας", top: "Πάνω", center: "Κέντρο", bottom: "Κάτω", busy: "Επεξεργασία φωτογραφίας…", error: "Η φωτογραφία δεν διαβάζεται. Δοκιμάστε JPG ή PNG.", size: "Επιλέξτε φωτογραφία έως 25 MB.", storage: "Το προσχέδιο παραμένει σε αυτή τη σελίδα. Η συσκευή δεν έχει χώρο για αποθήκευση· μην κλείσετε τη σελίδα. Ελευθερώστε χώρο πριν συνεχίσετε στην είσοδο." },
  en: { upload: "Photo (optional)", remove: "Remove photo", position: "Photo position", top: "Top", center: "Center", bottom: "Bottom", busy: "Processing photo…", error: "This photo could not be read. Try JPG or PNG.", size: "Choose a photo up to 25 MB.", storage: "Your draft remains on this page. Your device has no space to save it; keep this page open. Free some space before continuing to sign in." },
  it: { upload: "Foto (facoltativa)", remove: "Rimuovi foto", position: "Posizione della foto", top: "In alto", center: "Centro", bottom: "In basso", busy: "Elaborazione della foto…", error: "Impossibile leggere la foto. Prova JPG o PNG.", size: "Scegli una foto fino a 25 MB.", storage: "La bozza rimane su questa pagina. Il dispositivo non ha spazio per salvarla; non chiudere la pagina. Libera spazio prima di continuare all'accesso." },
} satisfies Record<Lang, unknown>;
export function validatePhotoFile(file: Pick<File, "size" | "name" | "type">) {
  if (file.size > 25 * 1024 * 1024) throw new Error("size");
  if (!/\.(jpe?g|png|heic|heif)$/i.test(file.name) && !/^image\/(jpeg|png|heic|heif)$/.test(file.type)) throw new Error("format");
}
/** Browser-only work is invoked by the upload handler, never during SSR. */
export async function resizePhoto(file: File): Promise<string> {
  validatePhotoFile(file);
  let blob: Blob = file;
  if (/\.(heic|heif)$/i.test(file.name) || /heic|heif/.test(file.type)) {
    const { default: convert } = await import("heic2any");
    const converted = await convert({ blob: file, toType: "image/jpeg", quality: 0.85 });
    const first = Array.isArray(converted) ? converted[0] : converted;
    if (!first) throw new Error("decode");
    blob = first;
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error("decode")); img.src = url; });
    if (!img.width || !img.height || img.width * img.height > 100000000) throw new Error("size");
    const scale = Math.min(1, 900 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale)); canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5, 0.35]) {
      const result = canvas.toDataURL("image/jpeg", quality);
      if (result.startsWith("data:image/jpeg;") && result.length <= PHOTO_LIMIT) return result;
    }
    throw new Error("size");
  } finally { URL.revokeObjectURL(url); }
}
