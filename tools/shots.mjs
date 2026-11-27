// shots.mjs — render the Bargain Radar site in headless Chrome over CDP and
// capture the four screenshots the kit needs.
//
// Chrome here runs with --remote-debugging-port=9222 (start it first, see
// README). The site is inlined into one data: URL because this VM's Chromium
// blocks localhost navigation and file:// reads fail inside the sandbox.
// The inline copy is byte-for-byte the same code as app/ — only the three
// <script src> tags and the stylesheet link are replaced by their contents,
// and main.js moves to the end of <body> (it needs the DOM to exist, which
// its `defer` gave it in the real file).
//
// Usage: node tools/shots.mjs
// Writes: screenshots/01-cover.png, 02-filter.png, 03-deal.png, 04-phone.png

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const appDir = join(root, "app");
const outDir = join(root, "screenshots");
mkdirSync(outDir, { recursive: true });

function inlineSite() {
  let html = readFileSync(join(appDir, "index.html"), "utf8");
  const css = readFileSync(join(appDir, "style.css"), "utf8");
  const dataJs = readFileSync(join(appDir, "data.js"), "utf8");
  const viewsJs = readFileSync(join(appDir, "views.js"), "utf8");
  const mainJs = readFileSync(join(appDir, "main.js"), "utf8");
  html = html.replace(
    '<link rel="stylesheet" href="style.css">',
    "<style>\n" + css + "\n</style>",
  );
  html = html.replace('<script src="data.js"></script>', "<script>\n" + dataJs + "\n</script>");
  html = html.replace('<script src="views.js"></script>', "<script>\n" + viewsJs + "\n</script>");
  html = html.replace('<script src="main.js" defer></script>', "");
  html = html.replace("</body>", "<script>\n" + mainJs + "\n</script>\n</body>");
  return "data:text/html;charset=utf-8," + encodeURIComponent(html);
}

const list = await (await fetch("http://127.0.0.1:9222/json/list")).json();
const page = list.find((t) => t.type === "page");
if (!page) throw new Error("no page target on :9222");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

let nextId = 0;
const pending = new Map();
const events = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id !== undefined && pending.has(d.id)) {
    pending.get(d.id)(d);
    pending.delete(d.id);
  } else if (d.method) {
    events.push(d);
  }
};

function send(method, params = {}) {
  return new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expression) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true });
  if (r.result?.exceptionDetails) {
    throw new Error("page JS error: " + JSON.stringify(r.result.exceptionDetails));
  }
  return r.result?.result?.value;
}

async function waitFor(cond, label, timeoutMs = 15000) {
  const start = Date.now();
  for (;;) {
    if (await cond()) return;
    if (Date.now() - start > timeoutMs) throw new Error("timeout waiting for " + label);
    await new Promise((r) => setTimeout(r, 200));
  }
}

async function shot(name, format = "png") {
  const r = await send("Page.captureScreenshot", { format });
  const buf = Buffer.from(r.result.data, "base64");
  const file = join(outDir, name + "." + format);
  writeFileSync(file, buf);
  const size = statSync(file).size;
  console.log(name + "." + format, size, "bytes");
  return { file, size };
}

const dataUrl = inlineSite();

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 1280, height: 800, deviceScaleFactor: 1, mobile: false,
});

// 01 — the board, desktop.
await send("Page.navigate", { url: dataUrl });
await waitFor(async () => (await evalJs("window.__shotReady === true")), "board render");
console.log("cards on board:", await evalJs("document.querySelectorAll('.card').length"));
console.log("count line:", await evalJs("document.getElementById('count').textContent"));
await shot("01-cover");

// 02 — the search filter working, desktop.
await evalJs(
  "const s = document.getElementById('search'); s.value = 'air fryer'; " +
  "s.dispatchEvent(new Event('input', { bubbles: true }));",
);
await waitFor(async () => (await evalJs("document.querySelectorAll('.card').length")) === 2, "filter to 2 cards");
console.log("filtered cards:", await evalJs("document.querySelectorAll('.card').length"));
await shot("02-filter");

// 03 — one deal's page, desktop. Clear the search first: the hash change
// is a same-document navigation, so the filter state would otherwise carry
// over into the deal shot.
await evalJs(
  "document.getElementById('search').value = ''; " +
  "document.getElementById('search').dispatchEvent(new Event('input', { bubbles: true }));",
);
await send("Page.navigate", { url: dataUrl + "#/deal/airpods-pro-3-target" });
await waitFor(async () => (await evalJs("window.__shotReady === true && !!document.querySelector('.detail')")), "deal page");
console.log("deal title:", await evalJs("document.querySelector('.detail h2')?.textContent"));
await shot("03-deal");

// 04 — the board on a phone.
await send("Emulation.setDeviceMetricsOverride", {
  width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
});
await send("Page.navigate", { url: dataUrl });
await waitFor(async () => (await evalJs("window.__shotReady === true")), "phone board");
await shot("04-phone");

ws.close();
console.log("done");
