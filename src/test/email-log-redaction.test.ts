import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@lovable.dev/email-js", () => {
  class EmailAPIError extends Error { code = "recipient_suppressed"; status = 403; }
  return { EmailAPIError, sendLovableEmail: vi.fn(async () => { throw new EmailAPIError("private@example.com"); }) };
});

import { sendEmail } from "@/lib/email/send.server";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe("private email log redaction", () => {
  it("does not log a suppressed recipient or provider error text", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "test-key");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail("private@example.com", "Subject", "Text")).toMatchObject({ sent: false });
    expect(log).toHaveBeenCalled();
    expect(JSON.stringify(log.mock.calls)).not.toContain("private@example.com");
  });
});