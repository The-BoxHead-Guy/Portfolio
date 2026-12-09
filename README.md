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
