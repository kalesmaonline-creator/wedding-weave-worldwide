/** Escape LIKE metacharacters: identity lookups are exact, case-insensitive email matches. */
export function exactEmailPattern(email: string): string {
  return email.trim().toLowerCase().replace(/[\\%_]/g, "\\$&");
}

/** Quoting alone does not stop spreadsheet formulas in user-controlled CSV cells. */
export function csvCell(value: unknown): string {
  const text = String(value ?? "");
  const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function photoBelongsToEvent(event: string, path: string): boolean {
  return /^[A-Za-z0-9_-]{1,80}$/.test(event) && path.startsWith(`${event}/`) &&
    /^[A-Za-z0-9_-]{1,80}\/[0-9a-fA-F-]{36}\.[A-Za-z0-9]{1,5}$/.test(path);
}

/** Card sessions may return only to this request's own site and the existing return screen. */
export function safeCheckoutReturnUrl(raw: string, requestOrigin: string): string {
  const url = new URL(raw);
  if (url.origin !== requestOrigin || url.username || url.password || url.pathname !== "/" ||
      url.searchParams.get("paid") !== "card" || url.searchParams.get("session_id") !== "{CHECKOUT_SESSION_ID}") {
    throw new Error("Invalid returnUrl");
  }
  return raw;
}