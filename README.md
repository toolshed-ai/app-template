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
- API keys needed → `config/.env.example`

## Notes on structure

Standard toolshed-ai app layout:

- `index.html` + `styles.css` — UI at the repo root (keeps the GitHub Pages URL stable)
- `app/js/` — browser logic in small modules, load order set in `index.html` (`main.js` last)
- `server/api/` — the app's HTTP endpoints (the UI never talks to external systems directly)
- `server/integrations/` — one folder per external system (postgres, etc.)
- `server/db/` — `schema.sql`, dated migrations (`YYYY-MM-DD_description.sql`), and
  `pgadmin-functions/` (function bodies run via pgAdmin — see its README)
- `docs/` — requirements + architecture, owned by Grayson
- `data/` — sample/test data (never hard-code data into pages)
- `config/.env.example` — documents required keys; real `.env` is gitignored
- `scripts/build-swa.sh` — assembles the Azure Static Web Apps deploy layout

## Look and feel

`styles.css` holds the shared toolshed-ai design tokens (colors, radius, type) at
the top and app-specific rules below the "App styles" divider. Keep the header
logo and rev stamp in place so every app reads as part of the same family.
