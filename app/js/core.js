// core.js -- shared helpers: one fetch helper for this tool's own API.
// The page only ever calls /api/... on its own site; the API talks to
// everything else (the marketplace, AI, a database, other systems).
APP.call = async function (path, body) {
  const r = await fetch(APP.api + path, body === undefined ? { cache: "no-store" } : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || ("That did not work (" + r.status + ")")); e.status = r.status; throw e; }
  return j;
};

// Ask the marketplace's AI through this tool's API (api/src/functions/ask.js).
APP.ask = async function (prompt) { return (await APP.call("/ask", { prompt: prompt })).text; };
