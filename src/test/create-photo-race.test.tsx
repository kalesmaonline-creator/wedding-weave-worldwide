import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n";
import { clearDraft, loadDraft } from "@/lib/draft";
import type { Draft } from "@/lib/draft";

const photo = vi.hoisted(() => ({ callback: null as ((value: string | null) => void) | null }));

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    createFileRoute: () => (options: Record<string, unknown>) => ({ ...options, useSearch: () => ({}) }),
    Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  };
});
vi.mock("@/components/InvitationPhotoField", () => ({
  InvitationPhotoField: ({ onPhoto }: { onPhoto: (value: string | null) => void }) => {
    photo.callback ??= onPhoto;
    return <span>Photo processing</span>;
  },
}));
vi.mock("@/components/PhonePreview", () => ({ PhonePreview: ({ d }: { d: Draft }) => <div data-testid="preview">{d.names}</div> }));
vi.mock("@/components/site", () => ({ Logo: () => <span>Kalesma</span> }));
vi.mock("@/components/TemplatePickerModal", () => ({ TemplatePickerModal: () => null }));
vi.mock("@/lib/posthog", () => ({ trackFunnel: vi.fn() }));
vi.mock("@/integrations/lovable/index", () => ({ lovable: { auth: { signInWithOAuth: vi.fn() } } }));

import { Route as CreateRoute } from "@/routes/create";

describe("create photo completion", () => {
  beforeEach(() => {
    clearDraft();
    localStorage.setItem("kalesma-lang", "el");
    photo.callback = null;
  });
  afterEach(() => { cleanup(); clearDraft(); localStorage.clear(); sessionStorage.clear(); });

  it("keeps names typed while an earlier photo upload was processing", () => {
    const CreatePage = (CreateRoute as unknown as { component: React.ComponentType }).component;
    render(<I18nProvider><CreatePage /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Συνέχεια →" }));
    expect(photo.callback).toBeTypeOf("function");

    fireEvent.change(screen.getByLabelText("Ονόματα"), { target: { value: "Άννα & Μάριος" } });
    const pendingPhoto = photo.callback!;
    act(() => pendingPhoto("data:image/jpeg;base64,YQ=="));

    expect(screen.getByLabelText("Ονόματα")).toHaveValue("Άννα & Μάριος");
    expect(screen.getByTestId("preview")).toHaveTextContent("Άννα & Μάριος");
    expect(loadDraft()).toMatchObject({ names: "Άννα & Μάριος", photo: "data:image/jpeg;base64,YQ==" });
  });
});
