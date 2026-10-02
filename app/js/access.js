// access.js -- the live check. The platform reads access only at sign-in and
// keeps it for hours, so every page load asks again (/api/why). A "no" swaps
// in the no-access view in place -- no automatic sign-out, so it cannot loop.
// A network error shows the page (the platform still enforces sign-in), so a
// blip never locks anybody out.
APP.ready = new Promise(function (done) {
  const show = () => { document.body.classList.remove("checking"); done(); };
  const t = setTimeout(show, 6000);
  fetch("/api/why", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
    clearTimeout(t);
    if (j && j.granted === false) { location.replace("/denied.html"); return; }
    if (j && j.who) { const w = document.getElementById("who"); if (w) w.textContent = j.who; }
    show();
  }).catch(() => { clearTimeout(t); show(); });
  fetch("/version.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(v => {
    const el = document.getElementById("ver"); if (el && v && v.rev) el.textContent = "Rev " + v.rev;
  }).catch(() => {});
});
