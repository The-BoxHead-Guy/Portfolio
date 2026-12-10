# Plan: SEO foundation for the Netlify SSR portfolio

## Spec

Goal: the deployed portfolio exposes correct crawl and preview metadata for every real URL it serves — canonical URLs, a sitemap, per-route social images, and JSON-LD structured data — and the result is verified against the live origin rather than assumed from local HTML.

Current state (verified): `/` and `/stack` set `title`/`description`/`og:title`/`og:description` in their route `head()`; `__root.tsx` deliberately sets no `og:image` so pages don't inherit a shared preview; `public/robots.txt` allows all agents but declares no `Sitemap:`; there is no `sitemap.xml` and no canonical link anywhere; `/llms.txt` is a server route returning `text/plain`.

Assumptions:

- The production domain is not decided yet. All absolute URLs come from one `SITE_URL` constant in `src/lib/site.ts`, overridable by `VITE_SITE_URL` in the Netlify UI, defaulting to `https://master-aless.netlify.app`. When the custom domain lands, the change is the env var plus the fallback — no URL strings scattered through routes.
- Canonicals must never use Netlify's per-deploy `URL` variable: a deploy preview would then advertise itself as canonical. The constant is the single source of truth.
- Case studies are not separate URLs. They render in a drawer on `/` via `?case=<slug>`, so they get no canonical, no sitemap entry, and no individual JSON-LD URL. They are described as an `ItemList` of `CreativeWork` on the home page. Creating per-case routes is a URL-structure decision and is **out of scope** here.
- `/llms.txt` stays out of the sitemap (it is an agent dossier, not an indexable page) but remains allowed by `robots.txt`.
- The `sitemap.xml` route follows the existing `llms[.]txt.ts` server-route pattern so the URL list is generated from one source instead of a hand-maintained static file.

Out of scope: custom-domain purchase/DNS, analytics, per-case routes, content rewrites, and any change to the site's visual design.

## Phase 1: One origin constant and canonical URLs

- [x] Create `src/lib/site.ts` exporting `SITE_URL` (`import.meta.env.VITE_SITE_URL ?? "https://master-aless.netlify.app"`, trailing slash stripped) plus a `canonical(path: string)` helper that returns an absolute URL and normalises `/` to a bare origin.
- [x] Add the three indexable paths to the same module as a `publicRoutes` list (`/`, `/stack`) so the sitemap and the canonical helper cannot drift apart.
- [x] Add `{ rel: "canonical", href: canonical("/") }` to the root `head()` links, and let each route's `head()` override it (root value must not leak onto `/stack`). — Implemented per route instead: this router version concatenates `links` from every matched route, so a root canonical would emit a duplicate tag. Each content route sets its own canonical.
- [x] Add `og:url` to `/` and `/stack`, matching their canonicals exactly.
- [x] Drop any `?case=` value from the canonical: opening a case study must not change the canonical URL.
- [x] Add a unit test asserting `canonical("/")`, `canonical("/stack")`, and a trailing-slash input all produce the expected absolute URLs, and that a `VITE_SITE_URL` override wins.
- [x] **Gate:** `pnpm test` passes, `pnpm build` exits 0, and the built HTML for `/` and `/stack` each contain exactly one `<link rel="canonical">` pointing at their own absolute URL. — Verified against `pnpm preview` SSR output (the build emits no prerendered HTML); one canonical per route.

## Phase 2: Sitemap and robots

- [x] Add `src/routes/sitemap[.]xml.ts` as a server route returning `application/xml; charset=utf-8` with a `<urlset>` built from `publicRoutes`, each entry carrying `<loc>` and `<lastmod>`.
- [x] Keep cache headers on the route consistent with `/llms.txt` (`public, max-age=300`).
- [x] Add a `Sitemap: <SITE_URL>/sitemap.xml` line to `public/robots.txt` while keeping every existing `Allow: /` group and adding no `Disallow`.
- [x] Confirm the Netlify function serves `/sitemap.xml` (the `[.]` escape must survive the adapter's route compilation) and that the route is not shadowed by the static directory.
- [x] **Gate:** `pnpm build` exits 0; locally `curl -D- /sitemap.xml` returns 200 with an XML content type, the body parses as XML, and its `<loc>` set is exactly `{origin}/` and `{origin}/stack`; `robots.txt` contains the `Sitemap:` line and no `Disallow`.

## Phase 3: Social preview images per route

- [x] Add a 1200×630 PNG for the home page and one for `/stack` under `public/og/`, matching the site's typography and palette (accent used only for the index label, per the project design rule).
- [x] Add `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, `twitter:image`, and `twitter:image:alt` to `/` and `/stack` only — never to `__root.tsx`, so the existing no-inheritance rule holds.
- [x] Point every image URL at `SITE_URL` (absolute), not a relative path, and keep `/` on `twitter:card: summary_large_image` with `/stack` upgraded from `summary` to `summary_large_image`.
- [x] Confirm each PNG is under ~300 KB and renders text legibly at 600 px wide.
- [x] **Gate:** `pnpm build` exits 0; in the built HTML both routes carry absolute `og:image`/`twitter:image` URLs; each URL fetches 200 with `image/png`; `__root.tsx` still contains no `og:image`.

## Phase 4: JSON-LD structured data

- [x] Add a `src/lib/structured-data.ts` module returning plain objects for `Person` (Jhon Alessandro, job title, location, `sameAs` GitHub, `email`) and `WebSite` (name, url, description), reusing `portfolio.ts` facts rather than retyping them.
- [x] Render a single `<script type="application/ld+json">` on `/` with an `@graph` of `Person` + `WebSite` + `ProfilePage`, and an `ItemList` of `CreativeWork` entries derived from `caseStudies` (name, description, `about`, no invented URLs).
- [x] Render a `WebPage` node on `/stack` referencing the same `Person` by `@id`, so both routes share one entity identity.
- [x] Emit JSON-LD through a typed helper that serialises with `JSON.stringify` and escapes `<` to avoid breaking out of the script tag.
- [x] Add a unit test that serialises the home graph, asserts it parses as JSON, and asserts every `@id` referenced by a nested node exists in the graph.
- [x] **Gate:** `pnpm test` passes; `pnpm build` exits 0; the built HTML for `/` contains one `ld+json` script whose payload parses with `jq`, and no script payload contains a raw `</script>`.

## Phase 5: Verification on the deployed origin, and docs

- [x] Run `pnpm build` and `pnpm preview`, then check `/`, `/stack`, `/sitemap.xml`, `/robots.txt` for canonicals, sitemap entries, image URLs, and JSON-LD.
- [ ] After merge and redeploy, fetch the deployed `/` and `/stack` and confirm canonical, `og:url`, and `og:image` all point at the configured origin, not at a preview URL.
- [ ] Fetch the deployed `/sitemap.xml` and confirm it is served with an XML content type and lists both routes under the production origin.
- [ ] Validate the deployed JSON-LD and confirm no `x-robots-tag: noindex` appears on `/`, `/stack`, or `/sitemap.xml`.
- [ ] Run Lighthouse against the deployed `/` in mobile mode, three runs, and record LCP, CLS, TBT, and the SEO score; confirm the SEO category reports no failures and LCP median is under 2.5 s.
- [ ] If a custom domain is configured during this phase, set `VITE_SITE_URL` in Netlify, redeploy, and re-run the checks above; otherwise record the swap as a one-variable follow-up in `docs/seo.md`.
- [x] Add a short SEO note under `docs/` covering the `SITE_URL` constant, the `VITE_SITE_URL` override, the sitemap route, and where OG images live.
- [ ] **Gate:** every deployed check passes (canonical origin, sitemap content type and contents, valid JSON-LD, no `x-robots-tag`, Lighthouse SEO with no failures and LCP median < 2.5 s), and `docs/seo.md` documents the origin override.

### Phase 5 status

Local preview checks passed: `/` and `/stack` each emit one canonical and a matching `og:url`, absolute `og:image`/`twitter:image` URLs that fetch 200 `image/png`, and one parseable `ld+json` script; `/sitemap.xml` returns 200 `application/xml; charset=utf-8` with both production-origin locs; `/robots.txt` has the `Sitemap:` line and no `Disallow`; `?case=` leaves the canonical unchanged.

The deployed-origin tasks and the Phase 5 gate remain open. They require merging this branch and letting Netlify redeploy, which is a human step — no commit, push, merge, or deploy was performed here. As of today the live origin is still the previous build (`/sitemap.xml` 404s; `/` and `/stack` carry no canonical or `og:image`), which is expected before redeploy. Re-run the remaining checks after promotion; no code change is pending for them.

## Follow-up (not part of this plan)

- Per-case-study URLs and their canonicals, sitemap entries, and JSON-LD — only if the drawer is ever promoted to real routes.
- `hreflang`/localisation, RSS, and analytics integration.

> Phase 4 verified via preview SSR (the build emits no prerendered HTML): `/` had exactly one `ld+json` script (`Person`, `WebSite`, `ProfilePage`, `ItemList`), its payload parsed with `jq`, and contained no raw `</script>`; `/stack` emitted `Person`, `WebSite`, `WebPage`.
