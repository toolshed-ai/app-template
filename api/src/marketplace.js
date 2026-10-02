/* marketplace.js -- everything this tool asks of its marketplace. The only
   file that talks to it.

     check(person)       may this person use this tool RIGHT NOW?
     ai(kind, body, who) the marketplace's AI (chat | embed); it holds the key
     person(req)         the signed-in person, from Static Web Apps' header

   It proves who it is with an app-only Microsoft token for the marketplace
   (client credentials with this tool's own sign-in settings), sent in
   x-marketplace-token -- Static Web Apps overwrites Authorization on the
   way into the marketplace's API. The marketplace accepts only the app it
   recorded when an admin connected this tool. No shared key exists.

   Settings (deploy-tool.ps1 sets them on the site): MARKETPLACE_URL,
   TOOL_SLUG, AAD_TENANT_ID, AAD_CLIENT_ID, AAD_CLIENT_SECRET.
   FAILS CLOSED: no settings, no answer, a slow answer -> "no". */

const base = () => (process.env.MARKETPLACE_URL || "").replace(/\/$/, "");
const slug = () => process.env.TOOL_SLUG || "";

let ident = null, tok = null;
async function marketplaceAppId(b) {
  if (ident && ident.base === b && Date.now() - ident.at < 3600_000) return ident.id;
  const r = await fetch(`${b}/api/status/_identity`, { signal: AbortSignal.timeout(5000) });
  const j = r.ok ? await r.json() : {};
  if (!j.app_id) throw new Error("marketplace identity unknown");
  ident = { base: b, id: j.app_id, at: Date.now() };
  return ident.id;
}
async function token(b) {
  if (tok && tok.exp - 60_000 > Date.now()) return tok.value;
  const { AAD_TENANT_ID: t, AAD_CLIENT_ID: id, AAD_CLIENT_SECRET: secret } = process.env;
  if (!t || !id || !secret) throw new Error("the tool's own sign-in settings are missing");
  const aud = await marketplaceAppId(b);
  const r = await fetch(`https://login.microsoftonline.com/${t}/oauth2/v2.0/token`, {
    method: "POST", signal: AbortSignal.timeout(5000),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret,
                                scope: `api://${aud}/.default` })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`token: ${j.error || r.status}`);
  tok = { value: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return tok.value;
}

/* From the header Static Web Apps adds to every API call: usually just the
   email (it passes no token claims to an API); the marketplace looks the
   person up by it. */
function person(req) {
  let p = null;
  try { p = JSON.parse(Buffer.from(req.headers.get("x-ms-client-principal") || "", "base64").toString("utf8")); } catch (_) {}
  if (!p) return null;
  const c = (p.claims || []).find(x => /objectidentifier$|^oid$/i.test(String(x.typ || x.type || "")));
  return { oid: c ? (c.val || c.value) : null, email: p.userDetails || null };
}

/* { granted, reason } -- never throws. */
async function check(who) {
  const b = base(), s = slug();
  if (!b || !s) return { granted: false, reason: "not connected to a marketplace (MARKETPLACE_URL / TOOL_SLUG)" };
  if (!who || (!who.oid && !who.email)) return { granted: false, reason: "no identity in the sign-in" };
  try {
    const url = `${b}/api/access/${encodeURIComponent(s)}?` + new URLSearchParams({ oid: who.oid || "", email: who.email || "" });
    const r = await fetch(url, { headers: { "x-marketplace-token": await token(b) }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return { granted: false, reason: `marketplace said ${r.status}` };
    const j = await r.json();
    return { granted: j && j.granted === true, reason: (j && j.reason) || "" };
  } catch (e) {
    return { granted: false, reason: `could not ask the marketplace (${e.message || e.name})` };
  }
}

/* The marketplace's AI. Returns { status, body } as it answered, so its
   plain-English errors reach the page unchanged. */
async function ai(kind, payload, who) {
  const b = base();
  if (!b || !slug()) return { status: 500, body: { error: "this tool is not connected to a marketplace" } };
  const r = await fetch(`${b}/api/ai/${kind}`, {
    method: "POST", signal: AbortSignal.timeout(44_000),
    headers: { "Content-Type": "application/json", "x-marketplace-token": await token(b), "x-tool-slug": slug() },
    body: JSON.stringify(Object.assign({}, payload, { user: who }))
  });
  const body = await r.json().catch(() => ({ error: `the marketplace said ${r.status}` }));
  return { status: r.status, body };
}

module.exports = { check, ai, person };
