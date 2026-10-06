# Instructions for Claude

Read this file at the start of every session on this project.

## About the owner

- Grayson Dawson (Toolshed AI) is not a software engineer -- plain English, no
  jargon, explain a term before using it. One step at a time; anything he
  runs himself gets sub-bullet steps, with full absolute paths in commands.
- Call out simplicity vs. risk as you go. He will usually take simplicity.
- Grayson edits `README.md`, `docs/`, `data/` and `toolshed.json`. Claude owns
  `app/`, `api/`, `db/` and `staticwebapp.config.template.json`.

## What this tool is

<Fill in when the project starts: one short paragraph. Link docs/requirements.md.>

## How a tool fits the marketplace (do not break these)

- **The marketplace decides who gets in.** `api/src/functions/roles.js` asks it
  at sign-in; `staticwebapp.config.template.json` makes every route need the
  `granted` role. Keep `rolesSource`, the `/*` granted rule and the anonymous
  `/toolshed.json` route. The check workflow fails without them.
- **Gate the data, not the page.** Every function that returns or changes data
  starts with `guard(req)` (`api/src/guard.js`). The page hiding things is a
  courtesy.
- **Fails closed.** No answer from the marketplace means no access.
- **AI goes through the marketplace** (`marketplace.ai`): this tool never holds
  an AI key. Usage is recorded there against this tool.
- **toolshed.json** is how marketplaces know this tool (format: the marketplace
  repo's docs/manifest.md). Name, description, suggested access, what it uses.
  Never department, grants, tenant or secrets.
- **Nothing client-specific in code.** Per-client values live in the site's
  settings or the tool's data. Secrets only in site settings / a key vault.
- The browser only calls this tool's own `/api/...`; outside systems go
  through `api/integrations/`.

## Layout (the form that worked on earlier builds)

- `app/` -- the web page: `index.html` (markup), `styles.css` (tokens at the
  top, shared parts, then "App styles"), `js/` small modules loaded in order
  (`config.js`, `core.js`, `access.js`, ..., `main.js` last). No inline
  CSS/JS monoliths.
- `api/` -- Azure Functions (Node 22): `src/marketplace.js`, `src/guard.js`,
  `src/functions/*.js` (one file per area), `integrations/`.
- `db/` -- schema and migrations, if the tool keeps data.
- `docs/` -- `requirements.md` (Grayson scopes), `architecture.md`.
- `data/` -- sample/test data. Never hard-code data into pages.

## Standing rules

- Toolshed branding: the tokens at the top of `app/styles.css`. Do not restyle
  one-off.
- Before large changes, summarize the plan in one or two sentences and confirm.
- Never delete files without asking.
- After UI changes, verify visually (screenshot via Chrome tools when available).
- The version shown on the page comes from `/version.json`, written at every
  deploy -- nothing to bump by hand.

## App logic rules

<Fill in: the domain rules that must not change without confirming.>

## Deploy

**Push to `main` deploys** (`.github/workflows/deploy.yml`, building with
`.github/build-tool.mjs`: fills `__TOOL_NAME__` and the tenant into the config,
writes version.json and toolshed.json, refuses a config without the roles
check, then confirms the site is live and still asks for sign-in).
The marketplace's `deploy-tool.ps1` ran once at the start (new-tool.ps1 does
it): it made the site, its sign-in and settings, and stored the deploy token
and repo variables on GitHub. Run it again only to change those (a new
secret, another marketplace). Keep build-tool.mjs in step with deploy-tool.

## Publishing on the Microsoft marketplace (later, per tool)

A tool that should be sold on its own follows the marketplace's pattern:
an Azure template for its resources, a portal form, a zip for Partner
Center, a private Azure Application offer (see marketplace-template
`infra/` and `marketplace/`). Not needed for tools shared through a
marketplace.

## Project-specific notes

(Claude: add dated decisions and gotchas here as the project evolves.)
