// Layout check: loads every route at several viewports in real Chrome and records
// document height, horizontal overflow, and (when present) the Stage frame position.
//
// Usage:
//   npm run build
//   npm run layout:check                    (= node scripts/layout-check.mjs --serve --assert)
//   node scripts/layout-check.mjs [--serve] [--base http://localhost:4173] [--out layout-report.json] [--viewports 1920x1080,375x667] [--assert]
// --serve starts `vite preview` on the port of --base, waits for it, and stops it when the check ends.
// Without --serve, start `npx vite preview --port 4173` yourself.
//
// Every context emulates prefers-reduced-motion, and a second pass per viewport loads each route with a history\n// index of 1 so the Back button is shown; --assert checks it adds no title-bar or document height.\n// --assert checks the measurements against requirements 10.2 to 10.4 and the 3.1 budgets, using
// scripts/layout-inventory.json (route -> class C/E, optional "exception"; "note" is informational and ignored; "backButtonWrap" accepts one extra title line from the Back button below 600px wide).
// It exits with code 1 and lists every failure.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";

const FLAGS = new Set(["assert", "serve"]);
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith("--")) continue;
  const key = argv[i].slice(2);
  args[key] = FLAGS.has(key) ? true : argv[++i];
}
const ASSERT = args.assert === true;
const BASE = args.base ?? "http://localhost:4173";
const OUT = args.out ?? "layout-report.json";
const VIEWPORTS = (args.viewports ?? "1920x1080,2560x1440,3440x1440,1366x768,1024x768,768x1024,375x667")
  .split(",")
  .map((v) => v.split("x").map(Number))
  .map(([width, height]) => ({ width, height }));

const MAIN_ROUTES = [
  "/", "/about", "/members", "/research-projects", "/research-team", "/publications",
  "/current-research", "/biophoton-lab-setup", "/plant-electrophysiology", "/polyhouse", "/gallery", "/contact",
];

function biophotonRoutes() {
  const file = path.resolve("src/data/biophoton/navigation.ts");
  const source = fs.readFileSync(file, "utf8");
  const items = [...source.matchAll(/id: "[^"]+", label: "[^"]+", path: "([^"]+)", component:/g)].map((m) => m[1]);
  return ["/biophoton", ...items];
}

const routes = [...MAIN_ROUTES, ...biophotonRoutes()];

// --serve: start `vite preview` on the port of --base (default 4173), wait until it answers, stop it at exit.
let server = null;
function stopServer() {
  if (!server) return;
  const s = server;
  server = null;
  if (process.platform === "win32" && s.pid) spawnSync("taskkill", ["/pid", String(s.pid), "/T", "/F"], { stdio: "ignore" });
  else s.kill();
}
process.on("exit", stopServer);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));

if (args.serve === true) {
  const port = new URL(BASE).port || "4173";
  const viteBin = path.resolve("node_modules/vite/bin/vite.js");
  server = spawn(process.execPath, [viteBin, "preview", "--port", port, "--strictPort"], { stdio: "ignore" });
  let exited = false;
  server.on("exit", () => { exited = true; });
  const deadline = Date.now() + 30000;
  let ready = false;
  while (!ready && !exited && Date.now() < deadline) {
    try {
      ready = (await fetch(BASE + "/")).ok;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  if (!ready) {
    console.error(`vite preview did not start on port ${port}${exited ? " (process exited; is the port in use or dist/ missing? run npm run build)" : " within 30s"}.`);
    process.exit(1);
  }
}

// Every context emulates reduced motion, so the page transition and menu motion are off and no
// measurement is taken mid-animation.
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
/** Loads a route, waits for fonts and images, and returns its measurements. */
async function measureRoute(page, route) {
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    // Wait for web fonts (Nunito) so heights are measured after the font swap.
    await document.fonts.ready;
    // Force lazy images to load so the measured height is final.
    document.querySelectorAll("img[loading=lazy]").forEach((img) => img.removeAttribute("loading"));
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
  });
  return page.evaluate(() => {
    const de = document.documentElement;
    const stage = document.querySelector("[data-stage]");
    const rect = stage ? stage.getBoundingClientRect() : null;
    const visible = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top + window.scrollY), height: Math.round(r.height) };
    };
    return {
      docHeight: de.scrollHeight,
      docWidth: de.scrollWidth,
      clientWidth: de.clientWidth,
      hOverflow: de.scrollWidth > de.clientWidth,
      stage: rect ? { left: Math.round(rect.left), width: Math.round(rect.width), height: Math.round(rect.height), top: Math.round(rect.top + window.scrollY) } : null,
      header: visible("header"),
      footer: visible("footer"),
      titleBar: (() => {
        // The title bar is the section that holds the breadcrumb navigation (PageTitle).
        const el = document.querySelector("main section:has(nav[aria-label=breadcrumb])");
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top + window.scrollY), height: Math.round(r.height) };
      })(),
      backButtons: document.querySelectorAll('[data-testid="back-button"]').length,
      backdrop: stage && stage.parentElement ? getComputedStyle(stage.parentElement).backgroundColor : getComputedStyle(document.body).backgroundColor,
    };
  });
}
for (const viewport of VIEWPORTS) {
  // Pass 1: every route is the first entry of the visit (direct entry), so there is no Back button.
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  const page = await context.newPage();
  const direct = new Map();
  for (const route of routes) direct.set(route, await measureRoute(page, route));
  await context.close();
  // Pass 2: the same routes with a history index of 1, which React Router reads on load, so the
  // Back button is shown as it is after navigating from another page.
  const withBackContext = await browser.newContext({ viewport, reducedMotion: "reduce" });
  await withBackContext.addInitScript(() => history.replaceState({ idx: 1, key: "layout-check", usr: null }, ""));
  const withBackPage = await withBackContext.newPage();
  for (const route of routes) {
    const withBack = await measureRoute(withBackPage, route);
    results.push({ route, viewport: `${viewport.width}x${viewport.height}`, ...direct.get(route), withBack });
  }
  await withBackContext.close();
}
await browser.close();

fs.writeFileSync(OUT, JSON.stringify(results, null, 2));

stopServer();

console.log(`Report written to ${OUT} (${results.length} measurements)`);
// Table of document heights: one row per route, one column per viewport ("*" marks horizontal overflow).
const labels = VIEWPORTS.map((v) => `${v.width}x${v.height}`);
const routeWidth = Math.max(5, ...routes.map((r) => r.length));
console.log(`\nDocument height (px) per route and viewport:`);
console.log(["route".padEnd(routeWidth), ...labels.map((l) => l.padStart(10))].join("  "));
for (const route of routes) {
  const cells = labels.map((l) => {
    const r = results.find((x) => x.route === route && x.viewport === l);
    return (r ? `${r.docHeight}${r.hOverflow ? "*" : ""}` : "-").padStart(10);
  });
  console.log([route.padEnd(routeWidth), ...cells].join("  "));
}
const overflow = results.filter((r) => r.hOverflow);
console.log(`\nHorizontal overflow: ${overflow.length} measurement(s)`);
for (const r of overflow.slice(0, 20)) console.log(`  ${r.viewport} ${r.route} (${r.docWidth} > ${r.clientWidth})`);

if (ASSERT) {
  const BUDGET = { stageWidth: 1920, stageHeight: 1080, header: 140, title: 100, footer: 120, extended: 2160 };
  const inventory = JSON.parse(fs.readFileSync(path.resolve("scripts/layout-inventory.json"), "utf8"));
  const failures = [];
  const fail = (r, msg) => failures.push(`${r.viewport} ${r.route}: ${msg}`);

  for (const route of routes) {
    if (!inventory[route]?.class) failures.push(`${route}: missing from scripts/layout-inventory.json`);
  }
  for (const r of results) {
    const entry = inventory[r.route] ?? {};
    // Back button (ssasr-page-transitions 8.1, 8.3): none on a direct entry, exactly one after in-site
    // navigation, and its appearance changes neither the title bar height nor the document height.
    if (r.backButtons !== 0) fail(r, `${r.backButtons} Back button(s) on a direct entry (expected 0)`);
    if (r.withBack) {
      if (r.withBack.backButtons !== 1) fail(r, `${r.withBack.backButtons} Back button(s) after in-site navigation (expected 1)`);
      // A "backButtonWrap" entry accepts one extra title line on phones (below 600px wide) only.
      const wrapAccepted = Boolean(entry.backButtonWrap) && Number(r.viewport.split("x")[0]) < 600;
      if (r.titleBar && r.withBack.titleBar && r.withBack.titleBar.height !== r.titleBar.height && !wrapAccepted) {
        fail(r, `title bar grows with the Back button (${r.titleBar.height}px -> ${r.withBack.titleBar.height}px)`);
      }
      if (r.withBack.docHeight !== r.docHeight && !wrapAccepted) fail(r, `document height changes with the Back button (${r.docHeight}px -> ${r.withBack.docHeight}px)`);
      if (r.withBack.hOverflow) fail(r, `horizontal overflow with the Back button (${r.withBack.docWidth} > ${r.withBack.clientWidth})`);
    }
    // Requirement 10.4: no horizontal scrollbar at any viewport.
    if (r.hOverflow) fail(r, `horizontal overflow (${r.docWidth} > ${r.clientWidth})`);

    const [w, h] = r.viewport.split("x").map(Number);
    if (w === BUDGET.stageWidth && h === BUDGET.stageHeight) {
      // Requirement 10.2: document height by class. An "exception" entry exempts an Extended route.
      if (entry.class === "C" && r.docHeight > BUDGET.stageHeight) fail(r, `Compact page is ${r.docHeight}px (max ${BUDGET.stageHeight})`);
      if (entry.class === "E" && r.docHeight > BUDGET.extended && !entry.exception) fail(r, `Extended page is ${r.docHeight}px (max ${BUDGET.extended})`);
      // Requirement 3.1 budgets.
      if (r.header && r.header.height > BUDGET.header) fail(r, `header ${r.header.height}px (max ${BUDGET.header})`);
      if (r.titleBar && r.titleBar.height > BUDGET.title) fail(r, `title bar ${r.titleBar.height}px (max ${BUDGET.title})`);
      if (r.footer && r.footer.height > BUDGET.footer) fail(r, `footer ${r.footer.height}px (max ${BUDGET.footer})`);
    }
    if (w > BUDGET.stageWidth) {
      // Requirement 10.3: Stage width, centering, and a non-white Backdrop.
      if (!r.stage) fail(r, "no [data-stage] element");
      else {
        if (r.stage.width !== BUDGET.stageWidth) fail(r, `Stage width ${r.stage.width} (expected ${BUDGET.stageWidth})`);
        const right = r.clientWidth - (r.stage.left + r.stage.width);
        if (Math.abs(r.stage.left - right) > 1) fail(r, `Stage not centered (left ${r.stage.left}, right ${right})`);
      }
      if (r.backdrop === "rgb(255, 255, 255)") fail(r, "Backdrop is white");
    }
  }

  if (failures.length) {
    console.error(`\nLayout assertions FAILED (${failures.length}):`);
    for (const f of failures) console.error(`  ${f}`);
    process.exit(1);
  }
  console.log(`\nLayout assertions passed (${results.length} measurements).`);
}
