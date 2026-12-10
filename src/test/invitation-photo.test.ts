import { afterEach, describe, expect, it, vi } from "vitest";
import { PHOTO_LIMIT, resizePhoto } from "@/lib/invitation-photo";
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function setup(fail = false) {
  const revoke = vi.fn();
  vi.stubGlobal("URL", class extends URL { static override createObjectURL() { return "blob:test"; } static override revokeObjectURL = revoke; });
  vi.stubGlobal("Image", class {
    width = 3600; height = 4800; onload: (() => void) | null = null; onerror: (() => void) | null = null;
    set src(_v: string) { queueMicrotask(() => fail ? this.onerror?.() : this.onload?.()); }
  });
  const ctx = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  const encoded = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,YQ==");
  return { revoke, ctx, encoded };
}
describe("invitation photo processor", () => {
  it("downscales large photos, flattens transparency and releases the object URL", async () => {
    const { revoke, ctx } = setup();
    expect(await resizePhoto(new File(["photo"], "photo.png", { type: "image/png" }))).toBe("data:image/jpeg;base64,YQ==");
    expect(ctx.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 675, 900);
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 675, 900);
    expect(revoke).toHaveBeenCalledWith("blob:test");
  });
  it("reduces quality when encoding exceeds the persisted limit", async () => {
    const { encoded } = setup();
    encoded.mockReturnValueOnce("data:image/jpeg;base64," + "a".repeat(PHOTO_LIMIT));
    const result = await resizePhoto(new File(["photo"], "photo.jpg"));
    expect(result.length).toBeLessThanOrEqual(PHOTO_LIMIT); expect(encoded).toHaveBeenCalledTimes(2);
  });
  it("rejects decode failures and still releases the object URL", async () => {
    const { revoke } = setup(true);
    await expect(resizePhoto(new File(["bad"], "photo.jpg"))).rejects.toThrow("decode");
    expect(revoke).toHaveBeenCalledWith("blob:test");
  });
});
