// toolshed-boot.js — resolves the access gate, then reveals exactly one of the
// three data-toolshed elements in index.html.
//
// This is the ONLY file that talks to @toolshed-ai/auth. Do not call the auth
// package from anywhere else, and never handle a token yourself.
//
// Loaded as type="module" (config.js and main.js stay classic scripts).

const el = (name) => document.querySelector('[data-toolshed="' + name + '"]');

function show(name) {
  ['loading', 'denied', 'app'].forEach((n) => {
    const node = el(n);
    if (node) node.hidden = n !== name;
  });
}

function deny(message) {
  const node = el('denied');
  if (node) {
    const slot = node.querySelector('[data-toolshed-reason]');
    if (slot) slot.textContent = message;
  }
  show('denied');
}

async function boot() {
  let config;
  try {
    config = await fetch('config/client.json', { cache: 'no-store' }).then((r) => r.json());
  } catch (err) {
    deny('Configuration could not be loaded.');
    console.error('[toolshed] config/client.json missing or invalid', err);
    return;
  }

  // No tile_slug means this repo is not a gated tile (the template itself, or a
  // marketplace). Nothing to gate on — show the page.
  if (!config.tile_slug) {
    show('app');
    return;
  }

  // --- Wire this up at B4, once @toolshed-ai/auth@1 is published -------------
  //
  //   import { toolshed } from '../../vendor/toolshed-auth.js';
  //   await toolshed.init();
  //   if (toolshed.access === 'granted') show('app');
  //   else deny(toolshed.explain?.find((s) => !s.ok)?.step ?? 'Access denied.');
  //   return;
  //
  // Until then a tile FAILS CLOSED, on purpose: a repo that declares a
  // tile_slug but has no auth wired must not render its UI.
  deny('This tool is not finished being set up yet.');
  console.warn('[toolshed] tile_slug is set but @toolshed-ai/auth is not wired. See B4.');
}

boot();
