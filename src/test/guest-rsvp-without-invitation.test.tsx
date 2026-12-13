import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

    expect(await screen.findByRole("heading", { name: "Πρόσκληση γάμου" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Με χαρά θα έρθω" })).toBeInTheDocument();
    expect(screen.queryByText(/Maria|Nikos|Μαρία|Νίκος/)).not.toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(`/api/public/rsvp?token=${TOKEN}`, expect.objectContaining({ signal: expect.any(AbortSignal) })));
    expect(screen.getByRole("button", { name: "Με χαρά θα έρθω" })).toBeInTheDocument();
    expect(screen.queryByText("Η πρόσκληση δεν είναι διαθέσιμη. Επικοινωνήστε με το ζευγάρι για τον σωστό σύνδεσμο.")).not.toBeInTheDocument();
  });

  function openPage() {
    const Page = (RsvpRoute as unknown as { component: React.ComponentType }).component;
    render(<I18nProvider><Page /></I18nProvider>);
  }

  it("hides the form until the guest lookup completes", async () => {
    let resolve!: (response: Response) => void;
    vi.mocked(fetch).mockReturnValue(new Promise<Response>((done) => { resolve = done; }));
    openPage();
    expect(screen.getByRole("status")).toHaveTextContent("Φόρτωση πρόσκλησης…");
    expect(screen.queryByRole("button", { name: "Με χαρά θα έρθω" })).not.toBeInTheDocument();
    await act(async () => resolve(Response.json({ guest: { name: "Καλεσμένος", attending: null }, invitation: null })));
    expect(await screen.findByRole("button", { name: "Με χαρά θα έρθω" })).toBeInTheDocument();
  });

  it("shows guidance without a form for an unknown guest token", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("Not found", { status: 404 }));
    openPage();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Επικοινωνήστε με το ζευγάρι για τον σωστό σύνδεσμο."));
    expect(screen.queryByRole("button", { name: "Με χαρά θα έρθω" })).not.toBeInTheDocument();
  });

  it.each(["service", "network"])("keeps the fallback form available after a %s failure", async (failure) => {
    if (failure === "service") vi.mocked(fetch).mockResolvedValue(new Response("Unavailable", { status: 503 }));
    else vi.mocked(fetch).mockRejectedValue(new Error("offline"));
    openPage();
    expect(await screen.findByRole("button", { name: "Με χαρά θα έρθω" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Δεν μπορέσαμε να φορτώσουμε τα στοιχεία");
  });

  it("shows correct-link guidance if the guest was removed before submitting", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ guest: { name: "Καλεσμένος", attending: null }, invitation: null }))
      .mockResolvedValueOnce(new Response("Not found", { status: 404 }));
    openPage();
    fireEvent.click(await screen.findByRole("button", { name: "Με χαρά θα έρθω" }));
    fireEvent.click(screen.getByRole("button", { name: "Αποστολή RSVP" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Επικοινωνήστε με το ζευγάρι"));
    expect(screen.queryByRole("button", { name: "Αποστολή RSVP" })).not.toBeInTheDocument();
  });
});
