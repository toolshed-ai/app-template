/* POST /api/roles -- the roles function (staticwebapp.config: rolesSource).
   Static Web Apps calls it right after a sign-in and enforces whatever roles
   it returns on every route. It asks the marketplace one question -- may
   this person use this tool? -- and returns ["granted"] or nothing. Fails
   closed (marketplace.js).

   GET /api/why -- the signed-in person asks "am I in, and if not, why?".
   The same check, for the caller only. The page and denied.html use it. */
const { app } = require("@azure/functions");
const mk = require("../marketplace");

function claim(claims, ...names) {
  for (const c of claims) {
    const t = String(c.typ || c.type || "").toLowerCase();
    if (names.some(n => t === n || t.endsWith("/" + n))) return c.val || c.value || null;
  }
  return null;
}

app.http("roles", {
  methods: ["POST"], authLevel: "anonymous", route: "roles",
  handler: async (req, context) => {
    const b = await req.json().catch(() => null);
    const claims = Array.isArray(b && b.claims) ? b.claims : [];
    const who = {
      oid: claim(claims, "http://schemas.microsoft.com/identity/claims/objectidentifier", "oid"),
      email: claim(claims, "preferred_username", "email", "emailaddress", "upn") || (b && b.userDetails) || ""
    };
    const v = await mk.check(who, { signin: true });
    context.log(`roles: ${who.oid ? who.oid.slice(0, 8) : "-"} granted=${v.granted} (${v.reason})`);
    return { status: 200, jsonBody: { roles: v.granted ? ["granted"] : [] } };
  }
});

app.http("why", {
  methods: ["GET"], authLevel: "anonymous", route: "why",
  handler: async (req) => {
    const who = await mk.person(req);
    if (!who) return { status: 401, jsonBody: { error: "not signed in" } };
    const v = await mk.check(who);
    return { status: 200, headers: { "cache-control": "no-store" },
             jsonBody: { granted: v.granted, who: who.email, why: v.reason } };
  }
});
