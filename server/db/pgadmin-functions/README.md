# pgAdmin functions

Each `.sql` file in this folder is the **body only** of one PostgreSQL function —
formatted to paste/drag straight into the **Code** tab of pgAdmin's
**Create → Function** dialog. Do **not** include a `create function` wrapper;
pgAdmin builds that from the dialog fields.

## How to create one in pgAdmin

1. In the browser tree: `<database> ▸ Schemas ▸ public ▸ Functions` →
   right-click → **Create → Function…**
2. **General** tab → set **Name**.
3. **Definition** tab → set **Return type** and **Language**; leave **Arguments** empty unless noted.
4. **Code** tab → drag the matching `.sql` file in (or paste its contents).
5. **Save**.

## Functions

| File | Name | Return type | Language | Args | Volatility |
|---|---|---|---|---|---|
| (none yet) | | | | | |
