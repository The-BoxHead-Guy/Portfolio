const DEFAULT_SITE_URL = "https://master-aless.netlify.app";

/**
 * Resolve the public origin. The trailing slash is stripped so callers can
 * concatenate paths without producing `//`.
 */
export function resolveSiteUrl(raw: string | undefined): string {
  const value = raw?.trim() || DEFAULT_SITE_URL;
  return value.replace(/\/+$/, "");
}

/** Single source of truth for every absolute URL the site emits. */
export const SITE_URL = resolveSiteUrl(import.meta.env["VITE_SITE_URL"]);

/** Indexable, canonical pages. The sitemap and canonicals both read this list. */
export const publicRoutes = ["/", "/stack"] as const;

/**
 * Absolute canonical URL for a public path. `/` normalises to the bare origin,
 * and a trailing slash is removed from every other path.
 */
export function canonical(path: string): string {
  const normalised = path.startsWith("/") ? path : `/${path}`;
  if (normalised === "/") return SITE_URL;
  return `${SITE_URL}${normalised.replace(/\/+$/, "")}`;
}

/** Absolute URL for a static asset under `public/`. */
export function assetUrl(path: string): string {
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalised}`;
}
