import { afterEach, describe, expect, it, vi } from "vitest";
import { createPublicClient } from "@/lib/public-client.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("public Supabase client configuration", () => {
  it("warns clearly when required server variables are missing", () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    expect(() => createPublicClient()).toThrow(
      "Supabase configuration is incomplete. Missing: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY.",
    );
    expect(warning).toHaveBeenCalledWith(
      "[Supabase] Supabase configuration is incomplete. Missing: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY.",
    );
  });
});
