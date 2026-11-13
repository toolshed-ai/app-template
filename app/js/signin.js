// signin.js -- sign-in for a tool on the FREE plan. Loaded before every
// other script. On Standard (plan.js says so) it does nothing: the platform
// signs people in and checks the marketplace before the page loads.
//
// On Free the platform checks nothing, so the page signs the person in with
// Microsoft itself (authorization code + PKCE, through the marketplace's app
// registration -- the builder registered this site's address on it), keeps
// the ID token for this tab, and adds it to every /api call as x-id-token.
// The tool's API checks that token and asks the marketplace on every data
// request (api/src/guard.js). Anyone with the link can load the empty page:
// never put private text in the page itself -- keep it in the data.
(function () {
  const A = window.TOOL_AUTH || {};
  if (A.plan !== "free") return;
  const KEY = "tool-id-token", PK = "tool-pkce";
  const redirect = location.origin + "/";
  const authority = `https://login.microsoftonline.com/${A.tenant}/oauth2/v2.0`;
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const rand = n => b64url(crypto.getRandomValues(new Uint8Array(n)));
  const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch (_) { return null; } },
                  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
                  del(k) { try { sessionStorage.removeItem(k); } catch (_) {} } };
  const claims = t => { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch (_) { return {}; } };
  const valid = s => s && s.id_token && s.exp * 1000 - 60000 > Date.now();

  async function login() {
    const verifier = rand(48), state = rand(16);
    const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    store.set(PK, { verifier, state, back: location.pathname + location.search + location.hash });
    const q = new URLSearchParams({ client_id: A.client, response_type: "code", redirect_uri: redirect, response_mode: "query",
      scope: "openid profile email", code_challenge: challenge, code_challenge_method: "S256", state, nonce: rand(16) });
    location.assign(`${authority}/authorize?${q}`);
    return new Promise(() => {});          // the page is leaving
  }
  async function finish(code, state) {
    const p = store.get(PK); store.del(PK);
    if (!p || p.state !== state) throw new Error("sign-in did not match -- try again");
    const r = await fetch(`${authority}/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: A.client, grant_type: "authorization_code", code, redirect_uri: redirect,
                                  code_verifier: p.verifier, scope: "openid profile email" }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.id_token) throw new Error(j.error_description || "sign-in failed");
    store.set(KEY, { id_token: j.id_token, exp: claims(j.id_token).exp || 0 });
    history.replaceState(null, "", p.back || "/");
  }

  /* Signed in before anything else runs; every /api call carries the token. */
  window.TOOL_SIGNIN = (async function () {
    const u = new URL(location.href);
    if (u.searchParams.get("code") && u.searchParams.get("state")) await finish(u.searchParams.get("code"), u.searchParams.get("state"));
    else if (u.searchParams.get("error")) throw new Error(u.searchParams.get("error_description") || "sign-in failed");
    if (!valid(store.get(KEY))) await login();
  })().catch(e => { document.body && (document.body.innerHTML = `<p style="font:15px system-ui;padding:40px">Could not sign you in: ${String(e.message).replace(/</g, "&lt;")}. <a href="/">Try again</a></p>`); throw e; });

  const real = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input.url;
    if (!/^\/api\//.test(url) && !url.startsWith(location.origin + "/api/")) return real(input, init);
    await window.TOOL_SIGNIN;
    let s = store.get(KEY);
    if (!valid(s)) await login();
    s = store.get(KEY);
    const h = new Headers((init && init.headers) || (typeof input !== "string" && input.headers) || {});
    h.set("x-id-token", s.id_token);
    const r = await real(input, Object.assign({}, init, { headers: h }));
    if (r.status === 401) { store.del(KEY); await login(); }
    return r;
  };
})();
