import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listGuests from "./tools/list-guests";
import listQuoteRequests from "./tools/list-quote-requests";

// Vite inlines the stable ref; the published SUPABASE_URL may be a proxy.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "stable-foundations",
  title: "Stable Foundations",
  version: "0.1.0",
  instructions: "Read-only tools for a Kalesma couple's wedding: guest list with RSVP status, and quote requests to professionals with their replies.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listGuests, listQuoteRequests],
});
