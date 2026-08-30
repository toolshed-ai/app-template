# Architecture (plain English)

<Describe how the app is wired once decided. Convention:>

```
Browser (index.html + styles.css + app/js/ modules)
   │  calls
   ▼
server/api/<endpoint>          ← the app's endpoints
   │  uses
   ▼
server/integrations/<system>   ← the only code that talks to each external system
   │
   ▼
<external system>              ← e.g. Azure Postgres
config/.env                    ← secrets, never committed
```

## Database files (pgAdmin)

`server/db/` is segmented :

- `schema.sql` — the tables, run once via a pgAdmin Query Tool
- `YYYY-MM-DD_description.sql` — dated one-off migrations, run in order
- `pgadmin-functions/` — one file per PostgreSQL function (body only); see its README

## Working copy

GitHub `main` is the source of truth. Local clone lives at
`C:\gd-ai\github\<repo-name>` via GitHub Desktop. No OneDrive copies.
