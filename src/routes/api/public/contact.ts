import { createFileRoute } from "@tanstack/react-router";

/**
 * Public contact form endpoint. No login required; validates input and
 * forwards the message to the Kalesma admin inbox via the managed email system (best-effort).
 * Never returns private data.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_INBOX = "kalesmaonline@gmail.com";

export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: any;
        try { body = await request.json(); } catch { return new Response("Bad request", { status: 400 }); }
        const name = String(body?.name ?? "").trim();
        const email = String(body?.email ?? "").trim();
        const message = String(body?.message ?? "").trim();
        if (!name || name.length > 100) return Response.json({ error: "name" }, { status: 400 });
        if (!EMAIL_RE.test(email) || email.length > 255) return Response.json({ error: "email" }, { status: 400 });
        if (!message || message.length > 4000) return Response.json({ error: "message" }, { status: 400 });

        const { sendEmail } = await import("@/lib/email/send.server");
        const text = `New contact form message\n\nName: ${name}\nEmail: ${email}\n\n${message}`;
        const result = await sendEmail(ADMIN_INBOX, `Kalesma contact: ${name}`, text);
        if (!result.sent) return Response.json({ error: "send" }, { status: 502 });
        return Response.json({ ok: true });
      },
    },
  },
});
