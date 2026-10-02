// main.js -- startup. Keep this file last in index.html.
APP.ready.then(async function () {
  // Example: data from this tool's own API (api/src/functions/hello.js).
  const el = document.getElementById("hello");
  if (el) {
    try { el.textContent = (await APP.call("/hello")).message; }
    catch (e) { el.textContent = "The API said: " + e.message; }
  }

  // The Ask AI box, when the page has one.
  const q = document.getElementById("askQ"), go = document.getElementById("askGo"), a = document.getElementById("askA");
  if (q && go) go.onclick = async () => {
    if (!q.value.trim()) return;
    go.disabled = true; a.textContent = "Thinking...";
    try {
      const r = await APP.ask(q.value);
      a.innerHTML = APP.md(r.text) + (r.sources && r.sources.length ? '<div class="sources">Sources: ' +
        r.sources.slice(0, 6).map(x => '<a href="' + APP.md(x.url) + '" target="_blank" rel="noopener">' + APP.md(x.title) + "</a>").join(" &middot; ") + "</div>" : "");
    }
    catch (e) { a.textContent = "Could not answer: " + e.message; }
    go.disabled = false;
  };
});
