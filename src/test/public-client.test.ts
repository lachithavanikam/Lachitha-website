import { afterEach, describe, expect, it, vi } from "vitest";
import { createPublicClient } from "@/lib/public-client.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("public Supabase client configuration", () => {
  it("warns clearly when required server variables are missing", () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    expect(() => createPublicClient()).toThrow(
      "Supabase configuration is incomplete. Missing: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY.",
    );
    expect(warning).toHaveBeenCalledWith(
      "[Supabase] Supabase configuration is incomplete. Missing: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY.",
    );
  });

  it("falls back to Vite Supabase settings when server variables are missing", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await createPublicClient().from("products").select("*");

    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      "https://example.supabase.co/rest/v1/products",
    );
    expect(new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get("apikey")).toBe(
      "sb_publishable_test",
    );
  });
});
