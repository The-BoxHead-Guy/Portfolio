# Plan: Remove Lovable and consolidate on pnpm

## Spec

Goal: the repository contains no Lovable dependency, configuration, comment, asset, or documentation reference, and pnpm is the single supported package manager. The app still builds, lints, tests, and serves the same SSR pages after the change.

Assumptions already verified:

- pnpm is the real package manager: `pnpm-lock.yaml` exists and `node_modules` is a pnpm store layout (`node_modules/.pnpm`), while `bun.lock`/`bunfig.toml` are leftover Lovable template files.
- Lovable touches the build only through `@lovable.dev/vite-tanstack-config` in `vite.config.ts`. Replacing that package with the standard TanStack Start Vite plugin set keeps the existing router, custom `src/server.ts` entry, Tailwind v4 styling, and `@` alias intact.
- `src/lib/lovable-error-reporting.ts` only forwards to `window.__lovable*` hooks injected by the Lovable editor preview. Outside Lovable it is a no-op, so it can be deleted without changing user-facing behavior.
- `.lovable/north-star/north-star.md` contains a real product goal. Preserve its text at `docs/product/north-star.md` instead of discarding it; `project.json` is pure template metadata and can be deleted.

Out of scope: Netlify adapter and deployment (covered by `plan-netlify-ssr.md`), content/copy changes, and SEO work (a separate plan created after both plans are complete). The 24h `minimumReleaseAge` supply-chain guard from `bunfig.toml` is not ported in this plan; see the final note.

Execution order matters: this plan must land before `plan-netlify-ssr.md`, because it removes the Lovable build wrapper that the Netlify plan replaces.

## Phase 1: Capture a green baseline

- [ ] Run `pnpm install --frozen-lockfile`.
- [ ] Run `pnpm lint`.
- [ ] Run `pnpm test`.
- [ ] Run `pnpm build` and record that the current Lovable-based build succeeds.
- [ ] **Gate:** install, lint, test, and build all exit 0 on the untouched tree.

## Phase 2: Consolidate on pnpm

- [ ] Delete the Bun lockfile and config: `git rm bun.lock bunfig.toml`.
- [ ] In `package.json`, add `"packageManager": "pnpm@12.26.0"` (the version reported by `pnpm -v`).
- [ ] In `package.json`, add `"engines": { "node": ">=22.12.0" }` (Vite 8's minimum).
- [ ] Keep `pnpm-lock.yaml` tracked; do not create npm or Yarn lockfiles.
- [ ] Run `pnpm install` so the lockfile metadata matches `package.json`.
- [ ] **Gate:** `git ls-files | grep -E 'bun\.lock|bunfig'` returns nothing, and `pnpm install --frozen-lockfile` exits 0.

## Phase 3: Replace the Lovable Vite wrapper

- [ ] Remove the Lovable build dependency and the now-unused Nitro dependency: `pnpm remove -D @lovable.dev/vite-tanstack-config nitro`.
- [ ] Rewrite `vite.config.ts` with the standard TanStack Start plugins, preserving the custom server entry:

  ```ts
  import { defineConfig } from "vite";
  import { tanstackStart } from "@tanstack/react-start/plugin/vite";
  import viteReact from "@vitejs/plugin-react";
  import tailwindcss from "@tailwindcss/vite";
  import tsConfigPaths from "vite-tsconfig-paths";

  export default defineConfig({
    plugins: [
      tsConfigPaths(),
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      tanstackStart({ server: { entry: "server" } }),
      viteReact(),
      tailwindcss(),
    ],
  });
  ```

- [ ] Do not re-add devtools, Nitro, compression, dedupe, or `ssr.external`/`resolve.external`; the standard plugin stack does not need them for this single-package app.
- [ ] Run `pnpm build`.
- [ ] Verify the build produced both `dist/client/` and `dist/server/`.
- [ ] Start `pnpm preview`, request `/` and `/stack`, and confirm each response contains server-rendered page markup and the expected `<title>`.
- [ ] **Gate:** `pnpm build` exits 0, `dist/client` and `dist/server` exist, `pnpm preview` serves both routes with SSR HTML, and `pnpm test` still passes.

## Phase 4: Remove Lovable runtime error reporting

- [ ] Delete `src/lib/lovable-error-reporting.ts`.
- [ ] In `src/routes/__root.tsx`, remove the `reportLovableError` import and the `useEffect` that calls it inside `ErrorComponent`.
- [ ] Remove the now-unused `useEffect` import from `react` in `src/routes/__root.tsx`; keep `console.error(error)` so boundary errors are still logged.
- [ ] **Gate:** `pnpm lint`, `pnpm test`, and `pnpm build` exit 0, and `grep -rn "reportLovableError\|lovable-error-reporting" src` returns nothing.

## Phase 5: Remove remaining Lovable references

- [ ] Rewrite `AGENTS.md` without the `<!-- LOVABLE:BEGIN -->` … `<!-- LOVABLE:END -->` block. Keep the existing `## Project rules` section and add: "Package manager is pnpm; do not add bun, npm, or yarn lockfiles."
- [ ] In `src/start.ts`, delete the Lovable Cloud comment block above `createStart` (the four lines about `attachSupabaseAuth` / `requireSupabaseAuth`). Leave the `requestMiddleware` and `csrfMiddleware` configuration unchanged.
- [ ] Move the north-star content to `docs/product/north-star.md`, dropping the "Lovable wrote this file" HTML comment but keeping the heading, goal, and metric.
- [ ] Delete `.lovable/project.json` and the remaining `.lovable/` directory.
- [ ] In `package.json`, change `"name": "tanstack_start_ts"` to `"name": "the-boxhead-guy-portfolio"`.
- [ ] Keep the real product mention of Supabase in `src/lib/portfolio.ts`; it describes the stack, not Lovable.
- [ ] **Gate:** `grep -rniE "lovable|__lovable" . --exclude-dir=node_modules --exclude-dir=.git --exclude=pnpm-lock.yaml` returns no matches, and `grep -ci lovable pnpm-lock.yaml` returns 0.

## Phase 6: Replace the README

- [ ] Replace `README.md` with a simple, descriptive README built from the existing project content. It must explain what the site is, what it contains, and how to run it, without duplicating the case-study copy that lives in `src/lib/portfolio.ts`:

  ````md
  # The Boxhead Guy — Portfolio

  Personal portfolio of Jhon Alessandro, an architect and systems engineer based in Venezuela. It presents production case studies in resilient backends, multi-tenant SaaS, and emergency response infrastructure.

  ## Overview

  The site has a portfolio home page with a case-study drawer and a dedicated stack page. Content — case studies, stack matrix, and the `/llms.txt` dossier — lives in `src/lib/portfolio.ts`; the pages and `/llms.txt` read from it so copy stays in sync.

  Focus areas:

  - Resilient backends and asynchronous pipelines
  - Multi-tenant SaaS with isolated schemas
  - Offline-first tools for emergency response

  ## Routes

  - `/` — portfolio overview and case-study drawer (`?case=<slug>`)
  - `/stack` — technical stack by layer
  - `/llms.txt` — plain-text dossier for language models

  ## Development

  Requires Node.js 22.12+ and pnpm.

  ```sh
  pnpm install
  pnpm dev
  ```

  - `pnpm build` — production build
  - `pnpm preview` — preview the production build locally
  - `pnpm test` — run tests
  - `pnpm lint` — run ESLint
  ````

- [ ] Keep the README free of duplicated case-study details; `src/lib/portfolio.ts` remains the source of truth.
- [ ] **Gate:** `README.md` contains no "Lovable" text, every command uses pnpm, and it describes the project, routes, and development workflow using the existing content.

## Phase 7: Final verification

- [ ] Force a clean dependency install: `pnpm install --frozen-lockfile --force`.
- [ ] Run `pnpm lint`, `pnpm test`, and `pnpm build`.
- [ ] Start `pnpm preview` and smoke-test `/`, `/stack`, and `/llms.txt`; confirm `/llms.txt` returns `text/plain` and the pages return SSR HTML.
- [ ] Re-run the reference scan: `grep -rniE "lovable|__lovable" . --exclude-dir=node_modules --exclude-dir=.git --exclude=pnpm-lock.yaml`.
- [ ] Review `git status` and confirm only the intended deletions, edits, and the two new docs files are present.
- [ ] **Gate:** clean install, lint, test, build, route smoke tests, and the reference scan all pass.

## Follow-up (not part of this plan)

- If the 24h release-age guard matters, port it to pnpm's `minimumReleaseAge` setting after confirming the unit and key supported by pnpm 12; do not guess the configuration.
