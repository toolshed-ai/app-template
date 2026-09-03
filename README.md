# <App Name>

**What it is:** <one-paragraph plain-English description of the app>

**Status:** New — built from `toolshed-ai/app-template`.

**How to run it:** Open `index.html` in any browser (it loads `styles.css` and the
`app/js/` modules from the same folder). Server features need the Azure deployment.

## How to start a new project from this template

1. On GitHub: open `toolshed-ai/app-template` → **Use this template** →
   **Create a new repository** → name it (kebab-case, e.g. `my-new-tool`).
2. In GitHub Desktop: **File → Clone repository** → pick the new repo → save to
   `C:\gd-ai\github\<repo-name>` (all toolshed-ai repos live here).
3. In a Claude session on that folder: ask Claude to read `CLAUDE.md` and fill in
   the placeholders (app name, what it is, app-logic rules).
4. On the new repo: **Settings → Code security** → turn on **Dependabot security
   updates**. `.github/dependabot.yml` comes with the template and watches
   `@toolshed/auth`, but the security-advisory toggle is per-repo and off by default.
5. Grayson scopes requirements in `docs/requirements.md`; Claude builds.

## Where the code lives

- GitHub: `toolshed-ai/<repo-name>`, branch `main` — the source of truth.
- Local working copy: `C:\gd-ai\github\<repo-name>` (GitHub Desktop clone). No OneDrive copies.

## Quick links

- What it should do → `docs/requirements.md`
- How it's wired together → `docs/architecture.md`
- Instructions for Claude → `CLAUDE.md`
- Per-client settings → `config/client.json`

## Notes on structure

Standard toolshed-ai app layout:

- `index.html` + `styles.css` — UI at the repo root (keeps the Static Web App path stable)
- `app/js/` — browser logic in small modules, load order set in `index.html` (`main.js` last)
- `app/js/toolshed-boot.js` — the only file that touches `@toolshed-ai/auth`; resolves the
  access gate and reveals one of the three `data-toolshed` elements
- `config/client.json` — **the only file that may hold client-specific values**
- `docs/` — requirements + architecture, owned by Grayson
- `data/` — sample/test data (never hard-code data into pages)
- `.gitattributes` — normalizes line endings so `git status` stays honest across clones
- `scripts/build-swa.sh` — assembles the Azure Static Web Apps deploy layout

## No backend in this repo

This app is a **static shell**. There is no `server/` folder, no database
connection, and no integration code — data goes through the shared platform API
at `/v1/app/<slug>/`, reached only through `@toolshed-ai/auth`.

An app that needs heavier server work still gets it: endpoints are added to
`platform-api` under that app's slug. Same capability, one codebase to patch
instead of fifty independent clones.

See `docs/architecture.md`.

## Look and feel

`styles.css` holds the shared toolshed-ai design tokens (colors, radius, type) at
the top and app-specific rules below the "App styles" divider. Keep the header
logo and rev stamp in place so every app reads as part of the same family.
