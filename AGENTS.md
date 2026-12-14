<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the sample vendor catalog and its localized copy in a browser-safe shared module; the public directory and home preview reuse it to avoid divergent data.
- Vendor category indices are append-only and synchronized across localized lists, filters and sample profiles; applications reuse those lists. Why: existing saved categories must not change meaning when new categories are added.
- Sample professional interactions must explicitly remain previews, never claim delivery or confirmed bookings; real requests require a separately implemented persistence and recipient workflow.
- Privileges live only in a dedicated roles table verified by server-side security-definer helpers — never in user-editable profile fields or browser storage. Why: prevents privilege escalation from the client.
- Pages that belong to a signed-in account live under the shared authenticated route group so they all inherit one guard. Why: avoids a protected page being reachable while signed out.
- Day-of tools (seating, door check-in, timeline, music lists) persist in wedding_guests columns and the wedding_timeline / wedding_songs tables, all scoped by the signed-in user's id. Why: every couple manages only their own event data.

- Quote requests are routed to the Kalesma admin team, who reply on the professional's behalf; professionals never receive couple contact details before a confirmed booking. Why: protects the 5% commission (no disintermediation).
- Paid plans are recorded as pending in event_purchases by the signed-in couple; only an admin (server-verified) or the signature-verified card webhook (Stripe, embedded checkout charging the order's locked amount) can mark them paid; only paid live rows count toward the early-bird limit. Why: clients must never self-activate a plan.
- Guest RSVP is authorized by the 32-hex per-guest token alone (validated in /api/public/rsvp), not by sign-in; the gift registry (IBAN/IRIS) is returned only after the guest answers "yes". Why: guests have no accounts, and bank details must not leak to non-attendees.

- MCP server: tools live in src/lib/mcp/tools (one per file), OAuth-protected via the backend issuer, queries run as the caller through src/lib/mcp/supabase.ts. Why: per-couple data must stay behind row-level security.
- Vendor logos/photos live in the private vendor-media bucket and are served via /api/public/vendor-media; they publish automatically and admins can remove them, while a database trigger blocks vendors from self-approving their profile. Why: the owner does not want to review every photo.
- Public vendor intake publishes unowned profiles using application_id and published_at; approved remains administrator review. claim_published_vendor atomically binds a confirmed mailbox and grants the role, only from the service handler. Why: immediate visibility must not grant access or overwrite another account.
- Guest-made invitation drafts live in browser storage (src/lib/draft.ts) and are linked to the account on the couple space page after magic-link sign-in. Why: visitors create without an account.
- Home pricing reuses the existing early-bird query and commission price helpers; home menu controls use shared accessible dropdown primitives. Why: avoids divergent prices and keeps touch navigation reliable.
- Homepage payment/add-on presentation uses browser-safe localized copy and existing add-on display constants; its purchase link returns signed-out visitors to /guests after sign-in. Why: promote products publicly without duplicating or bypassing the protected order flow.
- Destination wedding content uses a browser-safe localized module, the shared public shell and existing creation flow; category URL aliases map to unchanged persisted indices. Why: keeps navigation and translations consistent without duplicating event workflows.
- Showcase demo invitations live in the browser-safe module src/lib/demo-invitations.ts and render at /demo and /demo/$slug; their RSVP and guestbook stay in-page previews that never persist. Why: visitors must try the full flow without creating data or contacting anyone.
- Individual showcase invitations use a guest-facing layout without the public site's account navigation, promotional banner or full footer; retain language selection and consent. Why: shared samples must look like invitations rather than account dashboards.
- Homepage hero, audience-split, founder and feature copy plus image sources live in the browser-safe src/lib/home-copy.ts; the optional founder photo uses an eager asset glob and is omitted when absent. Why: localized copy stays shared and a missing personal photo never introduces a placeholder or broken import.
- Signature invitation designs (detailed A5 artwork, front + QR back; the wax-seal designs also get a tap-to-open envelope preview (ivory or champagne variant) in src/components/EnvelopeReveal.tsx) live in src/components/invitation-designs.tsx; their ids are appended to SIGNATURE_IDS in src/lib/invitation-themes.ts and shown first per event type, older looks are no longer offered for weddings, christenings and kids parties but saved ids still render. Why: saved theme ids must keep working while visitors see the polished designs.
- Homepage trust-bar rating is computed by the read-only getApprovedReviewStats (status = approved only) and formatted by src/lib/review-stats.ts; the item is hidden below 15 approved reviews. Why: never show invented or stale review counts.
- Partner commissions are direct-only in create_partner_commission; retired sponsor columns and historical tier-2 rows remain read-only history, never new entitlements. Why: removing a programme must not erase earned balances.
- Signed-out visitors can open the paid-plan payment dialog (PayPal/IRIS details, email used only in the payment reference); recording a pending order still requires sign-in. Why: showing payment options before sign-up removes funnel friction without letting clients self-activate.
- Load Stripe.js through a dynamic import of its pure entry only inside getStripe; never import its default runtime entry. Why: visiting public pages or opening PayPal/IRIS options must not download unused card scripts.
- Professional pricing tiers (free listing, featured tier) and the couple's end-to-end journey copy live in the browser-safe src/lib/vendor-pricing.ts with the money values as numeric constants; the featured tier is arranged by the owner over WhatsApp and is not self-activated in the app. Why: visible prices must match the tested numbers and no tier may promise placement the code does not enforce.
- The professional visit guide (questions and pricing summary for in-person meetings) is a printable file outside the app, never a route or form. Why: the owner uses it offline when visiting local businesses.
- Homepage photos use optimized CDN pointers; gallery images select a width through srcSet/sizes while hero preloads match the picture sources. Why: reduce mobile transfers without changing original photos used elsewhere.

- Invitation photos use the shared browser-invoked processor and photo field; photo position is persisted with the invitation and transferred by draftToInvitation. Draft storage falls back to tab storage, then page memory. Why: create, editor, print and guest views must retain the same photo without silent upload failures.
- Real RSVP pages load an explicit public invitation allowlist resolved from the guest token; demo content is rendered only for sample tokens. Why: preserve privacy while showing the couple’s actual event.

- New package payments expose only PayPal and IRIS/bank transfer; keep legacy Stripe settlement handlers intact for existing orders. Why: the owner cannot use Stripe, and removing historical verification would risk pending settlements.
- Email: Resend, consent for promotion, atomic claims, no blind retries; professional-email queues require verified owners and paid live commissions, drained daily. Why: privacy and no duplicates.

- Reply emails use fixed localized notices; details stay behind sign-in. Why: blocks guest-text injection.
- Gifts require long random codes; rotation preserves creators and benefits. Why: prevents guessing.
- Printable PDFs (planner, guestbook, bundle) live in the private printables bucket; orders are in printable_orders (separate from event_purchases), priced and consent-checked by create_printable_order, marked paid only by an admin, and downloaded via 5-minute signed URLs after a server-side paid check. Why: digital files must never be public or self-unlocked.
