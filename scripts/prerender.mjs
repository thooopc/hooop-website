// Post-build step: emit a static HTML file per route containing both the right
// <head> tags and the page's actual rendered content.
//
// Two problems, fixed in two stages.
//
// First (July): every URL served the same index.html, whose canonical pointed at
// the homepage — telling Google every page was a duplicate of "/" — and whose
// og: tags made every LinkedIn/WhatsApp share render as the generic homepage
// card. Social crawlers do not run JS, so client-side useSeo() cannot fix that.
//
// Second (August): the <head> was correct but the <body> was still an empty
// <div id="root">. Anything that does not execute JavaScript — GPTBot,
// PerplexityBot, ClaudeBot, and Googlebot before its deferred render pass —
// received a page with zero words on it. Measured: 3,298 bytes, no body text.
// Now every route is rendered to HTML here via dist-ssr/entry-server.js.
//
// main.jsx still uses createRoot rather than hydrateRoot, so React discards this
// markup and re-renders on the client. That is deliberate: it costs one extra
// paint and makes hydration mismatches structurally impossible, which matters in
// an app this size with animation and date-dependent content. Crawlers get the
// content; users get the same interactive app as before.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ROUTES, SITE_URL, OG_IMAGE } from "./seo-routes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const shell = readFileSync(join(dist, "index.html"), "utf8");

// Strip the placeholder head tags from the shell; each route re-adds its own.
const stripped = shell
  .replace(/<title>[\s\S]*?<\/title>/i, "")
  .replace(/<meta\s+name="description"[^>]*>/gi, "")
  .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
  .replace(/<meta\s+property="og:(?:type|url|title|description|image)"[^>]*>/gi, "")
  .replace(/<meta\s+name="twitter:(?:title|description|image)"[^>]*>/gi, "");

const headFor = (path, meta) => {
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${meta.type || "website"}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${esc(OG_IMAGE)}" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(OG_IMAGE)}" />`,
  ].join("\n    ");
};

// Load the SSR bundle. This used to fall back to head-only output and let the
// build pass, on the reasoning that correct metadata beats no deploy. That was
// wrong twice over. The module error that stops the SSR bundle loading usually
// breaks the browser bundle too, so the fallback shipped a blank page, not a
// JS-only one: in Oct 2026 every route served 4.5 KB of head while Vercel said
// READY. And a failed build leaves the previous good deployment serving, which
// beats a green deploy of nothing. So it is fatal. Do not soften it.
let renderRoute = null;
const ssrEntry = join(root, "dist-ssr", "entry-server.js");
if (existsSync(ssrEntry)) {
  try {
    ({ render: renderRoute } = await import(pathToFileURL(ssrEntry).href));
  } catch (err) {
    console.error(`\n  prerender: could not load the SSR bundle: ${err.message}`);
  }
} else {
  console.error(`\n  prerender: no SSR bundle at dist-ssr/entry-server.js`);
}
if (!renderRoute) {
  console.error("  prerender: refusing to emit head-only pages. Fix the SSR error above.\n");
  process.exit(1);
}

// No em dashes in anything a reader sees: body text, titles, meta and og
// descriptions. A house rule since Oct 2026, and it kept coming back because
// copy lives in a 4,000-line file and nine of the 57 cleared in Dec 2026 were
// written as the escape —, which text searches for the character missed.
// Checking the rendered HTML catches both forms, since they render the same.
// Scripts, styles and comments are not copy and are skipped; Sense's input
// normaliser legitimately contains an em dash in its regex.
//
// Each allowed exception names its page and exact text, and says why.
const EM_DASH = /—|&mdash;|&#8212;|&#x2014;/i;
const EM_DASH_ALLOWED = [
  // A direct quotation from Marina Bradford, Everloop. Punctuation inside a
  // partner's quote is not ours to change, and the quote also misspells the
  // product as "Pravah". Both wait on her approving an amended version.
  { path: "/prvaah", text: "as a continuum — not just an entry point" },
];
const copyOnly = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
const emDashes = [];

const ROOT_DIV = /<div id="root">\s*<\/div>/;

let written = 0;
const failed = [];

for (const [path, meta] of Object.entries(ROUTES)) {
  let html = stripped.replace(/<\/head>/i, `  ${headFor(path, meta)}\n  </head>`);

  if (renderRoute) {
    try {
      const body = renderRoute(path);
      if (!ROOT_DIV.test(html)) throw new Error('no empty <div id="root"> in the shell');
      html = html.replace(ROOT_DIV, `<div id="root">${body}</div>`);
    } catch (err) {
      failed.push([path, err.message]);
    }
  }

  const outDir = path === "/" ? dist : join(dist, path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html, "utf8");
  written++;

  let copy = copyOnly(html);
  for (const a of EM_DASH_ALLOWED) if (a.path === path) copy = copy.split(a.text).join("");
  const hit = copy.match(new RegExp(`[\\s\\S]{0,60}(?:${EM_DASH.source})[\\s\\S]{0,40}`, "i"));
  if (hit) emDashes.push([path, hit[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()]);
}

if (emDashes.length) {
  console.error(`\n  prerender: em dash in reader-facing copy on ${emDashes.length} route(s):`);
  emDashes.forEach(([p, ctx]) => console.error(`    - ${p}: …${ctx}…`));
  console.error("  Replace it with the punctuation the sentence needs, or add a named exception");
  console.error("  to EM_DASH_ALLOWED with the reason. Failing the build.\n");
  process.exit(1);
}

if (failed.length) {
  console.warn(`\n  prerender: ${failed.length} route(s) rendered head-only because SSR threw:`);
  failed.forEach(([p, m]) => console.warn(`    - ${p}: ${m}`));
  console.warn("");
}

// Warn if a sitemap URL has no metadata entry (i.e. a new page was added and
// this table was not updated) — it would silently fall back to the SPA shell.
const sitemapPath = join(root, "public", "sitemap.xml");
if (existsSync(sitemapPath)) {
  const urls = [...readFileSync(sitemapPath, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].replace(SITE_URL, "").replace(/\/$/, "") || "/");
  const missing = urls.filter((u) => !(u in ROUTES));
  if (missing.length) {
    console.warn(`\n  prerender: ${missing.length} sitemap URL(s) missing from seo-routes.mjs:`);
    missing.forEach((u) => console.warn(`    - ${u}`));
  }
}

const mode = renderRoute ? `${written - failed.length} with content` : "head-only";
console.log(`prerender: wrote ${written} static route(s) (${mode})`);
