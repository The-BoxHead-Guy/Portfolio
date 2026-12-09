# The Boxhead Guy — Portfolio

## Project rules

- Portfolio content (case studies, stack, llms dossier) lives in src/lib/portfolio.ts; pages and /llms.txt read from it so copy stays in sync.
- /llms.txt is a server route (src/routes/llms[.]txt.ts) returning text/plain so agents and curl get raw text.
- Open case study is held in the `?case=` search param on / so drawers are linkable and back-button friendly.
- Accent color is reserved for index labels, the terminal cursor and link hover states (design rule).
- Package manager is pnpm; do not add bun, npm, or yarn lockfiles.
