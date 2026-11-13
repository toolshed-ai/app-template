/* marketplace.js -- everything this tool asks of its marketplace(s). The
   only file that talks to them.

     check(person)       may this person use this tool RIGHT NOW? (both rings)
     ai(kind, body, who) the marketplace's AI (chat | embed); it holds the key
     person(req)         the signed-in person, from Static Web Apps' header

   It proves who it is with an app-only Microsoft token for the marketplace
   (client credentials with this tool's own sign-in settings), sent in
   x-marketplace-token -- Static Web Apps overwrites Authorization on the
   way into the marketplace's API. The marketplace accepts only the app it
   recorded when an admin connected this tool. No shared key.

   Settings (deploy-tool.ps1 sets them): MARKETPLACE_URL, TOOL_SLUG,
   AAD_TENANT_ID, AAD_CLIENT_ID, AAD_CLIENT_SECRET.

   A HOSTED COPY (a tool the provider runs for a client) also has
   HOSTED_FOR (the client's short name) and AI_MARKETPLACE_URL,
   AI_TENANT_ID, AI_CLIENT_ID, AI_CLIENT_SECRET: the PROVIDER's marketplace.
   Then: who gets in = the client's marketplace (ring 2, MARKETPLACE_URL);
   whether the tool is still on for that client = the provider's (ring 1,
   ring1() below); AI = the provider's key. */

const base = () => (process.env.MARKETPLACE_URL || "").replace(/\/$/, "");
const slug = () => process.env.TOOL_SLUG || "";
const hostBase = () => (process.env.AI_MARKETPLACE_URL || "").replace(/\/$/, "");
const hostedFor = () => (process.env.HOSTED_FOR || "").trim().toLowerCase();

/* The marketplace's app id (its public identity endpoint) and a token for
   it, per marketplace. Cached: a sign-in should cost one call, not three. */
const idents = new Map(), toks = new Map();
async function marketplaceAppId(b) {
  const c = idents.get(b);
  if (c && Date.now() - c.at < 3600_000) return c.id;
  const r = await fetch(`${b}/api/status/_identity`, { signal: AbortSignal.timeout(5000) });
  const j = r.ok ? await r.json() : {};
  if (!j.app_id) throw new Error("marketplace identity unknown");
  idents.set(b, { id: j.app_id, at: Date.now() });
  return j.app_id;
}
async function tokenFor(b, t, id, secret) {
  const c = toks.get(b);
  if (c && c.exp - 60_000 > Date.now()) return c.value;
  if (!t || !id || !secret) throw new Error("this tool's sign-in settings for that marketplace are missing");
  const aud = await marketplaceAppId(b);
  const r = await fetch(`https://login.microsoftonline.com/${t}/oauth2/v2.0/token`, {
    method: "POST", signal: AbortSignal.timeout(5000),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret,
                                scope: `api://${aud}/.default` })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`token: ${j.error || r.status}`);
  toks.set(b, { value: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 });
  return j.access_token;
}
/* The marketplace that decides who gets in. */
const token = b => tokenFor(b, process.env.AAD_TENANT_ID, process.env.AAD_CLIENT_ID, process.env.AAD_CLIENT_SECRET);
/* The provider's marketplace (hosted copies only). */
const hostToken = () => tokenFor(hostBase(), process.env.AI_TENANT_ID, process.env.AI_CLIENT_ID, process.env.AI_CLIENT_SECRET);

/* Ring 1, hosted copies only: is the tool still switched on for this
   client? { active, reason }. Not a hosted copy: always active. Cached for a
   minute; no answer = off (fails closed). */
let r1 = null;
async function ring1() {
  if (!hostedFor()) return { active: true, reason: "" };
  if (r1 && Date.now() - r1.at < 60_000) return r1;
  let v;
  try {
    const r = await fetch(`${hostBase()}/api/hosted/${encodeURIComponent(slug())}?client=${encodeURIComponent(hostedFor())}&mp=${encodeURIComponent(base())}`, {
      headers: { "x-marketplace-token": await hostToken(), "x-tool-slug": slug() }, signal: AbortSignal.timeout(5000) });
    const j = r.ok ? await r.json() : null;
    v = j && j.active === true ? { active: true, reason: "" }
      : { active: false, reason: j ? "switched off for your company by the provider" : `provider's marketplace said ${r.status}` };
  } catch (e) { v = { active: false, reason: `could not reach the provider (${e.message || e.name})` }; }
  r1 = Object.assign({ at: Date.now() }, v);
  return r1;
}

/* The signed-in person, from the header Static Web Apps adds. Static Web
   Apps passes no token claims to an API, so this is usually just the email
   (userDetails); the marketplace looks the person up by it. */
/* FREE plan (TOOL_PLAN=free): no platform sign-in, so the page sends the
   Microsoft ID token it got (app/js/signin.js) in x-id-token, and this
   checks it here: signature (Microsoft's published keys), issuer = the
   marketplace's tenant, audience = the marketplace's app, not expired. */
const crypto = require("crypto");
let jwks = null;
async function keys(tenant) {
  if (jwks && Date.now() - jwks.at < 3600_000) return jwks.keys;
  const r = await fetch(`https://login.microsoftonline.com/${tenant}/discovery/v2.0/keys`, { signal: AbortSignal.timeout(5000) });
  const j = await r.json();
  jwks = { at: Date.now(), keys: j.keys || [] };
  return jwks.keys;
}
async function idToken(t) {
  const tenant = (process.env.AAD_TENANT_ID || "").toLowerCase(), aud = process.env.AAD_CLIENT_ID || "";
  const parts = String(t || "").split(".");
  if (parts.length !== 3 || !tenant || !aud) return null;
  const dec = x => JSON.parse(Buffer.from(x, "base64url").toString("utf8"));
  let h, c;
  try { h = dec(parts[0]); c = dec(parts[1]); } catch (_) { return null; }
  if (h.alg !== "RS256") return null;
  let k = (await keys(tenant)).find(x => x.kid === h.kid);
  if (!k) { jwks = null; k = (await keys(tenant)).find(x => x.kid === h.kid); }
  if (!k) return null;
  const ok = crypto.verify("RSA-SHA256", Buffer.from(parts[0] + "." + parts[1]), crypto.createPublicKey({ key: k, format: "jwk" }),
                           Buffer.from(parts[2], "base64url"));
  const now = Date.now() / 1000;
  if (!ok || c.aud !== aud || String(c.tid || "").toLowerCase() !== tenant ||
      c.iss !== `https://login.microsoftonline.com/${tenant}/v2.0` || !(c.exp > now) || (c.nbf && c.nbf > now + 300)) return null;
  return { oid: c.oid || null, email: c.preferred_username || c.email || null };
}

/* The signed-in person, or null. Standard: Static Web Apps' header.
   Free: the checked ID token (async -- callers await it). */
async function person(req) {
  if ((process.env.TOOL_PLAN || "") === "free") return idToken(req.headers.get("x-id-token"));
  let p = null;
  try { p = JSON.parse(Buffer.from(req.headers.get("x-ms-client-principal") || "", "base64").toString("utf8")); } catch (_) {}
  if (!p) return null;
  const c = (p.claims || []).find(x => /objectidentifier$|^oid$/i.test(String(x.typ || x.type || "")));
  return { oid: c ? (c.val || c.value) : null, email: p.userDetails || null };
}

/* Ask for AI. kind = "chat" | "embed". A hosted copy asks the PROVIDER's
   marketplace (its key, its bill); anything else asks its own marketplace.
   Returns { status, body } as the marketplace answered. */
async function ai(kind, payload, who) {
  const hosted = !!(hostedFor() && hostBase());
  const b = hosted ? hostBase() : base();
  if (!b || !slug()) return { status: 500, body: { error: "this tool is not connected to a marketplace (MARKETPLACE_URL / TOOL_SLUG)" } };
  const headers = { "Content-Type": "application/json", "x-tool-slug": slug(),
                    "x-marketplace-token": hosted ? await hostToken() : await token(b) };
  if (hosted) headers["x-hosted-for"] = hostedFor();
  const r = await fetch(`${b}/api/ai/${kind}`, {
    method: "POST", signal: AbortSignal.timeout(44_000), headers,
    body: JSON.stringify(Object.assign({}, payload, { user: who }))
  });
  const body = await r.json().catch(() => ({ error: `the marketplace said ${r.status}` }));
  return { status: r.status, body };
}

/* { granted, reason } -- never throws. Ring 1 (hosted copies) then ring 2. */
async function check(who, opts) {
  const b = base(), s = slug();
  if (!b || !s) return { granted: false, reason: "not connected to a marketplace (MARKETPLACE_URL / TOOL_SLUG)" };
  if (!who || (!who.oid && !who.email)) return { granted: false, reason: "no identity in the sign-in" };
  const on = await ring1();
  if (!on.active) return { granted: false, reason: on.reason };
  try {
    const q = { oid: who.oid || "", email: who.email || "" };
    if (opts && opts.signin) q.event = "signin";     // roles.js: counted as a launch for guests
    const url = `${b}/api/access/${encodeURIComponent(s)}?` + new URLSearchParams(q);
    const r = await fetch(url, { headers: { "x-marketplace-token": await token(b) }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return { granted: false, reason: `marketplace said ${r.status}` };
    const j = await r.json();
    return { granted: j && j.granted === true, reason: (j && j.reason) || "" };
  } catch (e) {
    return { granted: false, reason: `could not ask the marketplace (${e.message || e.name})` };
  }
}

module.exports = { check, ai, person, ring1 };
