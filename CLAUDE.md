# Instructions for Claude

Read this file at the start of every session on this project.

## About the owner

- Grayson "Goose" (gdawsonai@outlook.com) is not a software engineer — explain things in plain English, no jargon.
- Grayson edits only `README.md`, `docs/`, and `data/`. Claude owns `index.html`, `styles.css`, `app/js/`, `server/`, and `scripts/`.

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

## Backend rules

- UI never calls external systems directly — always through `server/api/`.
- One external system = one folder in `server/integrations`.
- SQL run manually in pgAdmin is segmented in `server/db/`: `schema.sql` (run
  once), dated migrations (`YYYY-MM-DD_description.sql`), and function bodies in
  `pgadmin-functions/` (one file per function — see its README).
- Secrets live only in the host's environment (Azure SWA Environment variables)
  and `config/.env` locally (gitignored). Update `config/.env.example` when a
  new key is added.

## Deploy

GitHub repo `toolshed-ai/<repo-name>` → Azure Static Web Apps.
`scripts/build-swa.sh` builds `deploy/app` + `deploy/api`; the GitHub Action
deploys on every push to `main` (needs repo secret
`AZURE_STATIC_WEB_APPS_API_TOKEN`). Build output (`deploy/`, `node_modules/`,
`bin/`, `obj/`) stays out of the repo — commit source only.

## Project-specific notes

(Claude: add dated decisions and gotchas here as the project evolves.)
