# Architecture (plain English)

<Describe how the app is wired once decided. Convention:>

```
Browser  index.html + styles.css + app/js/ modules
   │
   │  app/js/toolshed-boot.js   ← the only file that touches the auth package
   ▼
@toolshed-ai/auth               ← sign-in, silent SSO, attaches the token
   │  toolshed.api.get('/things')
   ▼
api.toolshed-ai.com/v1/app/<slug>/…    ← the SHARED platform API. Not in this repo.
   │  validates the token, checks tenant + entitlement + role,
   │  then sets search_path to this client's own schema
   ▼
Postgres  appdata.<client>_<app>        ← isolated per client x app
```

**This repo contains no backend.** No `server/` folder, no database connection,
no integration code. That is deliberate: the app is a static shell, and every
authorization decision happens server-side on the shared API, where it can be
patched once instead of fifty times.

An app needing heavier server work gets endpoints added to `platform-api` under
its own slug — same capability, one codebase.

## Configuration

`config/client.json` is the only file here that may contain client-specific
values, and none of it is secret — client key, SPA application id, branding.
Its schema is in `toolshed-api-contract-v1.md` section 9.

The test that this repo is still genuinely reusable:

```
grep -ri "<client-name>" . --exclude=config/client.json     # must return nothing
```

## Working copy

GitHub `main` is the source of truth. Local clone lives at
`C:\gd-ai\github\toolshed-ai\<repo-name>` via GitHub Desktop. No OneDrive copies.
