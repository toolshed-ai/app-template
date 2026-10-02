# Architecture (plain English)

```
Browser   app/index.html + styles.css + js/ modules
   |  only ever calls this site's own /api/...
   v
This tool's API   api/src/functions/*.js  (Azure Functions, same site)
   |  guard(req): asks the marketplace "may this person use this tool now?"
   |  -> data: db/ (its own database, if any), integrations/ (outside systems)
   |  -> AI:   the marketplace's /api/ai (it holds the key, records usage)
   v
The marketplace   decides who gets in (grants), holds the AI key
```

**Who gets in.** Sign-in is Microsoft, through the marketplace's app
registration. Right after sign-in, the platform calls `api/src/functions/roles.js`,
which asks the marketplace; only people it says yes to get the `granted` role,
and every page needs that role. Data functions check again (`guard`), so a
removed grant stops the data straight away.

**Settings** (on the site, set by deploy-tool.ps1): `MARKETPLACE_URL`,
`TOOL_SLUG`, `AAD_TENANT_ID`, `AAD_CLIENT_ID`, `AAD_CLIENT_SECRET`. Anything
else the tool needs is listed in `config/.env.example`.

<Describe this tool's own pieces once decided: its data, its integrations.>
