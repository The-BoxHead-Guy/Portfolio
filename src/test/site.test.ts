import { afterEach, describe, expect, it, vi } from "vitest";

import { SITE_URL, canonical, publicRoutes, resolveSiteUrl } from "@/lib/site";

describe("site origin", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("builds absolute canonicals and normalises the root to a bare origin", () => {
    expect(canonical("/")).toBe(SITE_URL);
    expect(canonical("/stack")).toBe(`${SITE_URL}/stack`);
    expect(canonical("/stack/")).toBe(`${SITE_URL}/stack`);
  });

  it("keeps the public route list in sync with the canonical helper", () => {
    expect(publicRoutes).toEqual(["/", "/stack"]);
    expect(publicRoutes.map(canonical)).toEqual([SITE_URL, `${SITE_URL}/stack`]);
  });

  it("strips a trailing slash from the configured origin", () => {
    expect(resolveSiteUrl("https://example.test/")).toBe("https://example.test");
    expect(resolveSiteUrl("https://example.test///")).toBe("https://example.test");
    expect(resolveSiteUrl(undefined)).toBe("https://master-aless.netlify.app");
  });

  it("lets a VITE_SITE_URL override win", async () => {
    vi.stubEnv("VITE_SITE_URL", "https://portfolio.example/");
    vi.resetModules();

    const overridden = await import("@/lib/site");

    expect(overridden.SITE_URL).toBe("https://portfolio.example");
    expect(overridden.canonical("/stack")).toBe("https://portfolio.example/stack");
  });
});
