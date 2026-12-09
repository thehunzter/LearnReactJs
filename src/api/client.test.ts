import { afterEach, describe, expect, it, vi } from "vitest";
import { request, setApiHandlers } from "./client";

afterEach(() => { vi.unstubAllGlobals(); });
describe("API session handling", () => {
  it("shares one refresh between parallel 401s and retries both requests", async () => {
    let refreshes = 0;
    let calls = 0;
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.endsWith("/auth/refresh")) {
        refreshes++;
        await new Promise(resolve => setTimeout(resolve, 10));
        return Response.json({ user: { id: "u1", role: "admin" } });
      }
      calls++;
      return calls <= 2 ? Response.json({ error: { message: "Expired" } }, { status: 401 }) : Response.json({ ok: true });
    }));
    const results = await Promise.all([request<{ ok: boolean }>("/first"), request<{ ok: boolean }>("/second")]);
    expect(results).toEqual([{ ok: true }, { ok: true }]);
    expect(refreshes).toBe(1);
    expect(calls).toBe(4);
  });
  it("reports 403 without treating it as expiry", async () => {
    const expired = vi.fn();
    const forbidden = vi.fn();
    setApiHandlers({ expired, forbidden });
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: { message: "Forbidden" } }, { status: 403 })));
    await expect(request("/courses/1", { method: "DELETE" })).rejects.toMatchObject({ status: 403 });
    expect(forbidden).toHaveBeenCalledOnce();
    expect(expired).not.toHaveBeenCalled();
  });
});
