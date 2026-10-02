# integrations/

One folder (or file) per outside system this tool talks to -- a CRM, an ERP,
SharePoint, an email service. Functions in `src/functions/` call these; the
browser never calls an outside system directly.

Secrets for them live in the site's settings (Static Web App > Settings >
Environment variables) or a key vault -- never in this repo. List every
setting a tool needs in `config/.env.example`.

AI is NOT an integration here: it goes through the marketplace
(`src/marketplace.js`), which holds the key.
