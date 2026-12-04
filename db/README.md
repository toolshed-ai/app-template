# db/

For a tool that keeps its own data (`uses.database: true` in toolshed.json).
Toolshed's model: one Postgres server per client, one database per tool.

- `schema.sql` -- the baseline, run once when the database is made.
- Later changes: dated files `migrations/YYYY-MM-DD_what.sql`, additive only
  (the marketplace repo's server/db/migrations/README.md has the rules).

Made automatically: when the New Tool form's "Its own data" box is ticked, the
marketplace's builder makes this tool's database and its own login on the
marketplace's Postgres server and sets `PG_CONNECTION_STRING` (and
`SECRET_KEY`, if missing) on the site. Removing the tool deletes them.
Tables: add `schema.sql` here, then apply it with the marketplace's
`scripts/tool-database.ps1 -Slug <mp> -Tool <tool> -Source <this repo's folder>`
(safe to repeat). The API reaches the database from `src/` only, after `guard`.
