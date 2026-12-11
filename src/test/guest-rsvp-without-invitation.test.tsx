import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n";

const TOKEN = "a".repeat(32);

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    createFileRoute: () => (options: Record<string, unknown>) => ({ ...options, useParams: () => ({ token: TOKEN }) }),
    Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  };
});
vi.mock("@/components/site", () => ({ PageShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock("@/components/PhonePreview", () => ({ PhonePreview: () => <div>Saved invitation</div> }));
vi.mock("@/components/GuestCta", () => ({ GuestCta: () => null }));
vi.mock("@/components/InviteFooter", () => ({ InviteFooter: () => null }));
vi.mock("@/components/EventExtras", () => ({ AddToCalendar: () => null, Countdown: () => null, GuestInfo: () => null }));
vi.mock("@/components/DemoHostTools", () => ({ DemoHostTools: () => null }));

import { Route as RsvpRoute } from "@/routes/rsvp.$token";

describe("guest RSVP without a saved invitation", () => {
  beforeEach(() => {
    localStorage.setItem("kalesma-lang", "el");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      guest: { name: "Δοκιμαστικός Καλεσμένος", party_size: 1, attending: null, diet: null, companions: null },
      logistics: null,
      invitation: null,
    })));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); });

  it("shows the RSVP form and never substitutes sample event details", async () => {
    const RsvpPage = (RsvpRoute as unknown as { component: React.ComponentType }).component;
    render(<I18nProvider><RsvpPage /></I18nProvider>);

    expect(screen.getByRole("heading", { name: "Πρόσκληση γάμου" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Με χαρά θα έρθω" })).toBeInTheDocument();
    expect(screen.queryByText(/Maria|Nikos|Μαρία|Νίκος/)).not.toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(`/api/public/rsvp?token=${TOKEN}`, expect.objectContaining({ signal: expect.any(AbortSignal) })));
    expect(screen.getByRole("button", { name: "Με χαρά θα έρθω" })).toBeInTheDocument();
    expect(screen.queryByText("Η πρόσκληση δεν είναι διαθέσιμη. Επικοινωνήστε με το ζευγάρι για τον σωστό σύνδεσμο.")).not.toBeInTheDocument();
  });
});
