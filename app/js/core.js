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
// Returns { text, sources }.
APP.ask = async function (prompt) { return APP.call("/ask", { prompt: prompt }); };

// A little Markdown -- bold, bullets, headings, https links -- on text that is
// HTML-escaped first, so an answer can never inject markup.
APP.md = function (t) {
  let h = String(t || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return h.replace(/^#{1,3} (.+)$/gm, "<b>$1</b>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
          .replace(/^\s*[-*] (.+)$/gm, "&bull; $1")
          .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
};
