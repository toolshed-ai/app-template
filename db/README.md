# db/

For a tool that keeps its own data (`uses.database: true` in toolshed.json).
Toolshed's model: one Postgres server per client, one database per tool.

- `schema.sql` -- the baseline, run once when the database is made.
- Later changes: dated files `migrations/YYYY-MM-DD_what.sql`, additive only
  (the marketplace repo's server/db/migrations/README.md has the rules).

Not wired up automatically yet: the database and its connection setting
(`PG_CONNECTION_STRING` on the site) are made by hand for now. The API reaches
it from `src/` only, after `guard`.
