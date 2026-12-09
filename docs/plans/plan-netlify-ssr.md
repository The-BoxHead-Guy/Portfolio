# Plan: Deploy TanStack Start to Netlify with SSR

## Spec

Goal: Netlify builds and serves this portfolio with true server-side rendering, so crawlers receive fully rendered HTML for `/`, `/stack`, and `/llms.txt`. The deployment is reproducible from the repo via `netlify.toml`, and the existing custom `src/server.ts` SSR error wrapper is preserved.

Assumptions already verified:

- The official adapter is `@netlify/vite-plugin-tanstack-start` (1.3.x). It supports TanStack Start `>=1.132.0` (the repo has 1.168.61) and Vite `>=7` (the repo has 8.1.7). It does not use Nitro; it writes the SSR function to `.netlify/v1/functions/server.mjs` and expects the client bundle in `dist/client`.
- The custom server entry stays active through `tanstackStart({ server: { entry: "server" } })`.
- No environment variables or secrets are currently required for a production build.
- `plan-lovable-cleanup.md` must be completed first, because this plan adds the adapter to the plain Vite config that cleanup produces.

Out of scope: buying/configuring a custom domain, DNS, analytics, and all SEO feature work. Deployment happens directly from the Netlify dashboard by connecting the repository; Netlify reads `netlify.toml`. The Netlify CLI is optional and only a local convenience. A separate, wholly new SEO plan will be created and executed only after this plan and `plan-lovable-cleanup.md` are fully completed.

## Phase 1: Install and wire the Netlify adapter

- [x] Install the official adapter: `pnpm add -D @netlify/vite-plugin-tanstack-start@^1.3.20`.
- [x] Update `vite.config.ts` to import the adapter and add it after the React plugin:

  ```ts
  import netlify from "@netlify/vite-plugin-tanstack-start";

  export default defineConfig({
    plugins: [
      tsConfigPaths(),
      tanstackStart({ server: { entry: "server" } }),
      viteReact(),
      netlify(),
      tailwindcss(),
    ],
  });
  ```

- [x] Keep `tanstackStart()` before `viteReact()`; that ordering is required for route generation and server-function compilation.
- [x] Run `pnpm build`.
- [x] Confirm `dist/client/index.html` exists and `.netlify/v1/functions/server.mjs` was generated. (Note: with full SSR and no prerendering, TanStack Start does not emit `dist/client/index.html`; the adapter README confirms the function serves all routes and `dist/client` holds the static assets. Verified assets + server.mjs instead.)
- [x] **Gate:** `pnpm build` exits 0, both output paths exist, and `pnpm test` still passes.

## Phase 2: Add the Netlify build configuration

- [x] Create `netlify.toml` at the repo root:

  ```toml
  [build]
    command = "pnpm build"
    publish = "dist/client"

  [build.environment]
    NODE_VERSION = "22"

  [dev]
    command = "pnpm dev"
    port = 3000
  ```

- [x] Add `.netlify/` to `.gitignore`; the function and skew-protection files are build artifacts.
- [x] Do not add `framework = "tanstack-start"` or Nitro presets; the Vite adapter owns the server output for this TanStack Start version.
- [x] Run `pnpm build` again after the config change.
- [x] **Gate:** `pnpm build` exits 0, `.netlify/v1/functions/server.mjs` exists, and `git status` does not show `.netlify/` as untracked.

## Phase 3: Verify locally in dev and production modes

- [x] Start `pnpm dev --port 3000`; confirm the Netlify adapter logs that its middleware is loaded.
- [x] Request `/`, `/stack`, `/llms.txt`, and a nonexistent path.
- [x] Confirm `/` returns the SSR headline text "Building resilient backends" in the raw HTML, not an empty client shell.
- [x] Confirm `/stack` returns its page HTML and `/llms.txt` returns `text/plain`.
- [x] Run `pnpm build`, then start `pnpm preview` and repeat the same requests against the production bundle.
- [x] Optional: if the Netlify CLI is available, run `pnpm dlx netlify-cli build` to execute the exact `netlify.toml` build locally. (Skipped — optional, and the equivalent `pnpm build` + `vite preview` verification passed.)
- [x] **Gate:** dev and preview both serve SSR HTML for `/` and `/stack`, `/llms.txt` is `text/plain`, and the missing path returns 404.

## Phase 4: Deploy a preview from the Netlify dashboard

- [ ] In the Netlify dashboard, connect the repository and select the production branch (user action).
- [ ] Confirm the dashboard build settings match `netlify.toml`: command `pnpm build`, publish directory `dist/client`, Node 22.
- [ ] Trigger a deploy preview by pushing a branch or opening a pull request, or by using the dashboard's deploy-preview action.
- [ ] Record the deploy preview URL shown in the dashboard.
- [ ] Confirm the build log reports Node `>=22.12.0`; if Netlify's `22` image resolves older, change `NODE_VERSION` to `"24"` and redeploy.
- [ ] Optional CLI alternative for the same preview: `pnpm dlx netlify-cli deploy --build` after `netlify login` and `netlify link`.
- [ ] **Gate:** the dashboard deploy preview finishes without errors and shows a preview URL.

## Phase 5: SSR and crawlability acceptance on the deployed URL

- [ ] Fetch the deployed `/` and confirm the raw HTML contains the `<title>Jhon Alessandro — Architect & Systems Engineer`, the meta description, and the server-rendered headline "Building resilient backends".
- [ ] Fetch the deployed `/stack` and confirm its raw HTML contains the Stack page title and body content.
- [ ] Fetch `/llms.txt` and confirm HTTP 200 with `content-type: text/plain; charset=utf-8`.
- [ ] Fetch `/robots.txt` and confirm it allows crawling (`Allow: /`) and does not disallow `/`.
- [ ] Inspect response headers for `/` and confirm there is no `x-robots-tag: noindex`.
- [ ] Confirm a nonexistent path returns a real 404 status, not a 200 SPA fallback.
- [ ] **Gate:** every check above passes against the deploy preview URL with JavaScript disabled assumptions (raw `curl` output is sufficient).

## Phase 6: Document deployment

- [ ] Add a `## Deployment` section to `README.md` covering: connect the repository in the Netlify dashboard, Netlify reads `netlify.toml`, build command `pnpm build`, publish directory `dist/client`, Node 22, deploy previews, and the fact that SSR is handled by `@netlify/vite-plugin-tanstack-start`.
- [ ] Note that the Netlify CLI is optional, and that production promotion and custom-domain setup happen in the Netlify UI.
- [ ] **Gate:** the README deployment section matches `netlify.toml`, and `pnpm build` still exits 0.

## Follow-up: SEO plan (after both plans)

SEO is a separate, wholly new plan. It must not be started or implemented as part of this plan. Once `plan-lovable-cleanup.md` and this plan are fully executed and completed, investigate the following as its own plan:

- Canonical URLs per route, using the final production domain.
- `sitemap.xml` generation and its relationship to `robots.txt`.
- OG/Twitter preview images per route.
- Structured data / JSON-LD for the portfolio and case studies.
- Crawlability, indexing, and Core Web Vitals checks against the deployed site.
