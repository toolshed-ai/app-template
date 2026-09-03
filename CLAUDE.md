# Instructions for Claude

Read this file at the start of every session on this project.

## About the owner

- Grayson "Goose" (gdawsonai@outlook.com) is not a software engineer — explain things in plain English, no jargon.
- Grayson edits only `README.md`, `docs/`, `data/`, and `config/client.json`. Claude owns `index.html`, `styles.css`, `app/js/`, and `scripts/`.

## What this app is

<Fill in when the project starts: one short paragraph. Link docs/requirements.md.>

## Standing rules

- Apply toolshed-ai branding to all visual output: the design tokens at the top of
  `styles.css`, the header logo, and the rev stamp. Don't restyle apps one-off.
- UI markup stays in root `index.html`; styles in root `styles.css`; JS lives in
  small modules under `app/js/` loaded in the order set in `index.html`
  (`main.js` always last). No inline CSS/JS monoliths.
- Before large changes, summarize the plan in one or two sentences and confirm.
- Never delete files without asking.
- After UI changes, verify visually (screenshot via Chrome tools when available).
- Update `README.md` ("How to run it") whenever setup steps change.
- Bump the rev stamp (`Rev YYYY-MM-DD.n` in `index.html`, and `APP_REV` in
  `app/js/config.js`) on every UI change.
- Sample/test data lives in `data/` — never hard-code data into pages.

## App logic rules

<Fill in: the domain rules that must not change without confirming — pricing
formulas, state transitions, etc. Keep them here so every session sees them.>

## Data rules — read this before writing anything that fetches

**This app has no backend of its own.** There is no `server/` folder and there
must not be one. If you find yourself wanting to add API endpoints, a database
connection, or an integration folder to this repo, stop — that work belongs in
the shared platform API, not here.

- All data goes through the shared API at `/v1/app/<tile_slug>/`, reached only
  through `@toolshed-ai/auth`. Never call an external system from the browser.
- **Never handle a token.** The auth package attaches it. There is deliberately
  no way to obtain a raw access token from app code.
- Authorization is enforced server-side on every request — tenant allow-list,
  then entitlement, then the user's role. Never gate on the page and assume you
  are done; the page is a shell by design.
- `app/js/toolshed-boot.js` is the only file that touches `@toolshed-ai/auth`.
  Leave the three `data-toolshed` elements in `index.html` alone.
- An app that genuinely needs heavier server work still gets it — as endpoints
  added to `platform-api` under this app's slug. One place to patch, not fifty.
- Secrets never live in this repo. `config/client.json` holds only public,
  per-client values (client key, SPA app id, branding). Anything that must stay
  secret belongs on the server side of the platform API.

**Why it is this way:** every app is an independent clone. Anything
security-critical that gets copied into a clone is a fix you will one day forget
to apply to forty-nine other repos.

## Deploy

GitHub repo `toolshed-ai/<repo-name>` → Azure Static Web Apps.
`scripts/build-swa.sh` builds `deploy/app` + `deploy/api`; the GitHub Action
deploys on every push to `main` (needs repo secret
`AZURE_STATIC_WEB_APPS_API_TOKEN`). Build output (`deploy/`, `node_modules/`,
`bin/`, `obj/`) stays out of the repo — commit source only.

## Project-specific notes

(Claude: add dated decisions and gotchas here as the project evolves.)
