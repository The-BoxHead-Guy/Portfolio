# Plan: Prune dead dependencies, then upgrade to current versions

## Spec

Goal: the project ships only the dependencies the site actually uses, and every remaining dependency is on a current, supported version — so the codebase is a fresh starting point rather than a shadcn/Lovable template carrying 40+ unused packages.

Two workstreams, in this order:

1. **Prune** — delete the unreachable component tree and every dependency only it used.
2. **Upgrade** — move the surviving dependencies to current versions, in batches ordered from lowest to highest blast radius.

Assumptions, verified by static analysis of the tree as it stands:

- Reachability from the real entry points (`src/start.ts`, `src/server.ts`, `src/router.tsx`, the five route files, `src/test/*`) leaves **17 reachable files and 48 unreachable** — the entire `src/components/ui/` tree (46 files), `src/hooks/use-mobile.tsx`, and `src/lib/utils.ts`. Nothing in `src/routes/`, `src/components/site-chrome.tsx`, `src/components/case-drawer.tsx`, `src/lib/portfolio.ts`, or the tests imports any of them.
- Consequently the live third-party surface is only `react`, `react-dom`, `@radix-ui/react-dialog`, `@tanstack/react-router`, `@tanstack/react-start`, `@tanstack/react-query`, `tailwindcss`, `tw-animate-css`. Everything else in `dependencies` is either imported exclusively by dead files or imported nowhere at all.
- **`src/lib/utils.ts` is deliberately kept** as the shared `cn` helper (it imports `clsx` and `tailwind-merge`). It stays even though the tree has no current call site; `@typescript-eslint/no-unused-vars` is already off, so an unreferenced export does not fail lint. **`clsx` and `tailwind-merge` therefore stay too.**
- `@hookform/resolvers`, `date-fns`, and `zod` have **zero import sites** anywhere in the repo — template leftovers, not dependencies.
- `@testing-library/react` is **kept** as the intended component-test entry point, even though the single existing test renders nothing. It brings `@testing-library/dom@10` transitively, which is the peer `@testing-library/jest-dom@8` requires — so no explicit `dom` dependency is added.
- `@tanstack/router-plugin` is **kept untouched** as a build-time plugin, even though it has no import site. No probe, no version change beyond what TanStack Start requires.
- `nitro` and `@lovable.dev/vite-tanstack-config` are **not** handled here. `plan-lovable-cleanup.md` Phase 3 already removes both, which also deletes the `nitro` beta→rc upgrade from scope entirely.
- `typescript@7` is out of scope and blocked: `typescript-eslint@8.75.0` peers `typescript >=4.8.4 <6.1.0`.
- Styling is out of scope. The CSS token baseline in `src/styles.css` (including `--sidebar-*` and `--chart-*`) is left exactly as-is regardless of whether a given token still has a consumer — the focus here is dependencies, not stylesheets.

Precondition: **`plan-lovable-cleanup.md` must be fully executed before Phase 1.** Both plans edit `package.json` and the lockfile, and the cleanup plan rewrites `vite.config.ts` and removes the Lovable build wrapper. Running this plan first would conflict.

Out of scope: Netlify/SSR deployment, SEO, CSS/styling changes, and any content or copy change. No new features are added; this plan only removes and upgrades.

## Phase 1: Baseline and precondition check

- [x] Confirm the Lovable cleanup landed: `grep -rniE "lovable" . --exclude-dir=node_modules --exclude-dir=.git --exclude=pnpm-lock.yaml` returns nothing, and `bun.lock` / `bunfig.toml` no longer exist.
- [x] Confirm `vite.config.ts` no longer imports `@lovable.dev/vite-tanstack-config`.
- [x] Run `pnpm install --frozen-lockfile`.
- [x] Run `pnpm lint`, `pnpm test`, and `pnpm build`; record that all three exit 0.
- [x] Record the baseline for later comparison: `du -sb dist/client` = 531187 bytes; `pnpm list --depth 0 | wc -l` = 81 lines.
- [x] **Gate:** the preconditions hold, and install, lint, test, and build all exit 0 on the untouched tree, with the `dist/client` byte size and dependency count written down.

## Phase 2: Delete the unreachable source tree

- [x] `git rm -r src/components/ui` (46 files).
- [x] `git rm src/hooks/use-mobile.tsx` and remove the now-empty `src/hooks/` directory.
- [x] `git rm components.json` (the shadcn registry config points at a component alias that no longer exists).
- [x] **Keep `src/lib/utils.ts`** — do not delete it, and do not touch `src/styles.css`.
- [x] Remove stale ignore entries that belong to deleted tooling in `eslint.config.js` (`.vinxi`, `.oj-cache`) and check `.prettierignore` / `.gitignore` for the same.
- [x] **Gate:** `grep -rn "@/components/ui\|@/hooks/use-mobile" src` returns nothing, `src/lib/utils.ts` still exists with `cn` exported, `git status` shows no modification to `src/styles.css`, and `pnpm lint` exits 0.

## Phase 3: Remove the dead dependencies

- [x] Remove the 36 dependencies imported only by the deleted tree:

  ```sh
  pnpm remove \
    @radix-ui/react-accordion @radix-ui/react-alert-dialog @radix-ui/react-aspect-ratio \
    @radix-ui/react-avatar @radix-ui/react-checkbox @radix-ui/react-collapsible \
    @radix-ui/react-context-menu @radix-ui/react-dropdown-menu @radix-ui/react-hover-card \
    @radix-ui/react-label @radix-ui/react-menubar @radix-ui/react-navigation-menu \
    @radix-ui/react-popover @radix-ui/react-progress @radix-ui/react-radio-group \
    @radix-ui/react-scroll-area @radix-ui/react-select @radix-ui/react-separator \
    @radix-ui/react-slider @radix-ui/react-slot @radix-ui/react-switch @radix-ui/react-tabs \
    @radix-ui/react-toggle @radix-ui/react-toggle-group @radix-ui/react-tooltip \
    class-variance-authority cmdk embla-carousel-react input-otp lucide-react \
    react-day-picker react-hook-form react-resizable-panels recharts sonner vaul
  ```

- [x] Remove the 3 zero-import leftovers: `pnpm remove @hookform/resolvers date-fns zod`.
- [x] Do **not** remove `clsx`, `tailwind-merge`, `@testing-library/react`, or `@tanstack/router-plugin` — all four are kept by decision.
- [x] Keep `react`, `react-dom`, `@radix-ui/react-dialog`, all three `@tanstack/*` runtime packages, `tailwindcss`, `tw-animate-css`, `@tailwindcss/vite`, and `vite-tsconfig-paths` — every one is still required.
- [x] **Gate:** `pnpm lint`, `pnpm test`, and `pnpm build` exit 0; `pnpm list --depth 0 | wc -l` is at least 35 lower than the Phase 1 baseline; and `node -e` over `package.json` confirms none of the 39 removed names remain in `dependencies` or `devDependencies`, while `clsx`, `tailwind-merge`, and `@testing-library/react` are still declared.

## Phase 4: Upgrade the lint toolchain to ESLint 10

Rationale: ESLint 9.39.5 is officially end-of-life ("This version is no longer supported"), and every installed plugin already accepts `^10` — typescript-eslint 8.75, eslint-plugin-react-refresh 0.5.8, eslint-plugin-prettier 5.x, eslint-config-prettier 10.x.

- [x] `pnpm add -D eslint@^10.16.0 @eslint/js@^10.0.1 globals@^17.15.0 eslint-plugin-react-refresh@^0.5.8`.
- [x] Run `pnpm lint` and fix every new finding surfaced by the v10 default rules.
- [x] Where a v10 rule is genuinely unwanted, disable it explicitly in `eslint.config.js` with a comment explaining why — do not downgrade the version to silence it.
- [x] **Gate:** `pnpm lint` exits 0 with no suppression broader than a single named rule, and `pnpm test` exits 0.

## Phase 5: Upgrade the test and type toolchain

Rationale: `jsdom@20` is eleven majors behind and the oldest unsupported piece in the tree; `@testing-library/jest-dom@8` peers `vitest >=5`, so it must land with `vitest@5`, never before.

- [x] `pnpm add -D vitest@^5.1.2 jsdom@^31.0.1 @testing-library/jest-dom@^8.0.0 @vitejs/plugin-react@^6.3.1 @types/node@^26.6.11`.
- [x] Confirm `@testing-library/dom` still resolves to a single v10 installation, since `jest-dom@8` requires it as a peer and it arrives via the retained `@testing-library/react`.
- [x] Confirm no `vitest.config.ts` option was removed in v5; adjust only if `pnpm test` reports an unknown config key.
- [x] **Gate:** `pnpm test` exits 0 with the same single test passing, `pnpm lint` exits 0, and `pnpm why @testing-library/dom` resolves to a single v10 installation.

## Phase 6: Upgrade Vite and realign the rolldown override

Rationale: `vite@8.4.1` requires `rolldown ~1.3.4`, while `package.json` pins `overrides.rolldown` to `1.2.1`. Upgrading Vite without touching the override forces a rolldown version outside Vite's own range and is the single change most likely to break the build.

- [x] `pnpm add -D vite@^8.4.1`.
- [x] In `package.json`, raise `overrides.rolldown` from `1.2.1` to `^1.3.4` so it satisfies Vite's declared range.
- [x] Run `pnpm install` so the override is applied to the lockfile.
- [x] Run `pnpm build` and inspect the output for rolldown warnings about mismatched versions.
- [x] **Gate:** `pnpm build` exits 0, both `dist/client` and `dist/server` exist, `pnpm test` exits 0, and `pnpm preview` serves `/` and `/stack` with server-rendered HTML.

## Phase 7: Upgrade the TanStack runtime trio

Rationale: these carry the routing, SSR, and route-tree generation the whole site depends on. They are exact-pinned, so `pnpm up` will never move them, and they must move together.

- [x] `pnpm add @tanstack/react-router@^1.171.0 @tanstack/react-start@^1.170.1`.
- [x] Leave `@tanstack/router-plugin` at its current pin unless `@tanstack/react-start@1.170.1` itself demands a different one; if it does, raise it to the minimum that version requires and record the reason. **Raised 1.168.43 → 1.170.1**: `@tanstack/start-plugin-core@1.173.1` (dep of react-start 1.170.1) depends on exactly `@tanstack/router-plugin@1.170.1`; pinning direct to the same version avoids two plugin copies.
- [x] Regenerate `src/routeTree.gen.ts` through a build (never hand-edit it) and review its diff for anything beyond version noise.
- [x] **Gate:** `pnpm build` exits 0, `pnpm test` exits 0, `pnpm preview` serves `/`, `/stack`, and `/llms.txt` — with `/llms.txt` returning `Content-Type: text/plain` and the pages returning rendered HTML.

## Phase 8: Upgrade eslint-plugin-react-hooks to v7

Rationale: two majors at once, with a reshaped config export and compiler-powered rules. Isolated in its own phase because it is the remaining change most likely to surface new findings in existing code.

- [x] `pnpm add -D eslint-plugin-react-hooks@^7.1.1`.
- [x] Read the installed package's README to confirm the exact flat-config export name before editing `eslint.config.js`; do not guess between `configs.recommended` and the newer variants.
- [x] Update the plugin block in `eslint.config.js` to the shape v7 documents, keeping the existing `no-restricted-imports` and `react-refresh/only-export-components` rules intact.
- [x] **Gate:** `pnpm lint` exits 0, and any new hook rule that fires in `src/routes/*` or `src/components/*` is either fixed or explicitly disabled with a stated reason.

## Phase 9: Final verification

- [x] Force a clean install: `pnpm install --frozen-lockfile --force`.
- [x] Compare `du -sb dist/client` and `pnpm list --depth 0 | wc -l` against the Phase 1 baseline; record both deltas. **dist/client: 531187 → 478309 bytes (−52,878, −9.95%). Dependency list: 81 → 42 lines (−39).**
- [x] Start `pnpm preview` and smoke-test `/`, `/stack`, `/llms.txt`, and `/?case=<slug>` (the drawer deep link).
- [x] Re-run `pnpm outdated` and confirm the only remaining entry is `typescript`, documented as blocked.
- [x] Compare `du -sb dist/client` and `pnpm list --depth 0 | wc -l` against the Phase 1 baseline; record both deltas.
- [x] Review `git status` and confirm only intended deletions, version bumps, the `rolldown` override, and this plan file are present — and that `src/styles.css` and `src/lib/utils.ts` are unmodified.
- [x] **Gate:** clean install, lint, test, build, and all four route smoke tests pass; `pnpm outdated` lists nothing except the blocked `typescript` entry; both recorded deltas are printed in the summary.

## Appendix A — removal ledger

| Bucket                                         | Count  | Packages                                                                                                                                                                                                                             |
| ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dead-import only                               | 36     | 25 `@radix-ui/*` (all except `react-dialog`), `class-variance-authority`, `cmdk`, `embla-carousel-react`, `input-otp`, `lucide-react`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `recharts`, `sonner`, `vaul` |
| Zero-import leftovers                          | 3      | `@hookform/resolvers`, `date-fns`, `zod`                                                                                                                                                                                             |
| **Total removed**                              | **39** |                                                                                                                                                                                                                                      |
| Kept by decision                               | 4      | `clsx`, `tailwind-merge` (for `src/lib/utils.ts`), `@testing-library/react`, `@tanstack/router-plugin`                                                                                                                               |
| Removed by `plan-lovable-cleanup.md`, not here | 2      | `@lovable.dev/vite-tanstack-config`, `nitro`                                                                                                                                                                                         |

Surviving runtime dependencies: `react`, `react-dom`, `@radix-ui/react-dialog`, `@tanstack/react-router`, `@tanstack/react-start`, `@tanstack/react-query`, `@tanstack/router-plugin`, `clsx`, `tailwind-merge`, `tailwindcss`, `tw-animate-css`, `@tailwindcss/vite`, `vite-tsconfig-paths`.

## Deferred

- `typescript` 5.9.3 → 7.0.2 — blocked by `typescript-eslint@8.75.0` (`typescript >=4.8.4 <6.1.0`). Revisit when typescript-eslint ships TS 7 support; this will keep appearing in `pnpm outdated`.
- Supply-chain guard: `plan-lovable-cleanup.md` deletes `bunfig.toml`, which carries the 24h `minimumReleaseAge` setting, and pnpm does not read that file. If the guard matters, port it to pnpm's own `minimumReleaseAge` configuration **after** these upgrades land, confirming the key and unit for the installed pnpm version first — do not guess. Until then, upgrades are unprotected against freshly published versions.
