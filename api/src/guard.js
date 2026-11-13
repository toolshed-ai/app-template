/* guard.js -- "gate the data, not the page". Every function that returns or
   changes data starts with:

     const who = await guard(req);
     if (who.res) return who.res;      // 401 / 403, already worded

   The platform let this person in at sign-in, but that answer is kept for
   hours; guard asks the marketplace again (cached 60 seconds per person),
   so a removed grant stops the data straight away, not at the next sign-in. */
const mk = require("./marketplace");

const cache = new Map();   // email|oid -> { at, granted, reason }

async function guard(req) {
  const who = await mk.person(req);
  if (!who) return { res: { status: 401, jsonBody: { error: "not signed in" } } };
  const key = `${who.oid || ""}|${who.email || ""}`;
  let v = cache.get(key);
  if (!v || Date.now() - v.at > 60_000) {
    v = Object.assign({ at: Date.now() }, await mk.check(who));
    cache.set(key, v);
    if (cache.size > 2000) cache.clear();
  }
  if (!v.granted) return { res: { status: 403, jsonBody: { error: "you do not have access to this tool", reason: v.reason } } };
  return { who };
}

module.exports = { guard };
