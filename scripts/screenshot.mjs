import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, extname, normalize } from 'node:path';
import { homedir } from 'node:os';
import { banner, info, ok, warn, error, summary } from './lib/banner.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DIST = join(ROOT, 'dist');
const OUT = process.env.SHOT_OUT || join(ROOT, 'Docs', 'screenshots');
const PAGE = process.env.SHOT_PAGE || '/en/';

const started = Date.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  join(homedir(), 'Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'),
  join(homedir(), 'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium'),
  'chrome-headless-shell', 'chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome'
].filter(Boolean);

function findChrome() {
  for (const c of CANDIDATES) { if (c.includes('/') || c.includes('\\')) { if (existsSync(c)) return c; } }
  for (const c of CANDIDATES) { if (!(c.includes('/') || c.includes('\\'))) return c; }
  return null;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

function serveStatic(root) {
  return new Promise((res) => {
    const server = createServer(async (req, r) => {
      try {
        let p = decodeURIComponent((req.url || '/').split('?')[0]);
        if (p.endsWith('/')) p += 'index.html';
        const file = normalize(join(root, p));
        if (!file.startsWith(root)) { r.writeHead(403); r.end(); return; }
        let body = await readFile(file).catch(() => null);
        if (!body) body = await readFile(join(root, p, 'index.html')).catch(() => null);
        if (!body) { body = await readFile(join(root, '404.html')).catch(() => Buffer.from('nf')); r.writeHead(404); }
        else r.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream' });
        r.end(body);
      } catch { r.writeHead(500); r.end(); }
    });
    server.listen(0, '127.0.0.1', () => res({ server, port: server.address().port }));
  });
}

// Minimal CDP client over Node's built-in WebSocket.
class CDP {
  constructor(wsUrl) { this.ws = new WebSocket(wsUrl); this.id = 0; this.pend = new Map(); this.ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && this.pend.has(m.id)) { const { res, rej } = this.pend.get(m.id); this.pend.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } }; }
  ready() { return new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; }); }
  send(method, params = {}) { return new Promise((res, rej) => { const i = ++this.id; this.pend.set(i, { res, rej }); this.ws.send(JSON.stringify({ id: i, method, params })); }); }
  close() { try { this.ws.close(); } catch { /* ignore */ } }
}

async function launchChrome(chrome, port) {
  const child = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return { child, wsUrl: page.webSocketDebuggerUrl };
    } catch { /* not ready */ }
    await sleep(150);
  }
  throw new Error('Chrome DevTools not reachable');
}

async function captureOne(cdp, url, outPath, { width, height, mobile, fullPage = true }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  try { await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: mobile }); } catch { /* optional */ }
  await cdp.send('Page.navigate', { url });
  await sleep(1200);
  let shotParams = { format: 'png', captureBeyondViewport: fullPage };
  if (fullPage) {
    try {
      const m = await cdp.send('Page.getLayoutMetrics');
      const css = m.cssContentSize || m.contentSize || { width, height };
      shotParams = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.ceil(css.width || width), height: Math.ceil(css.height || height), scale: 1 } };
    } catch { shotParams = { format: 'png', captureBeyondViewport: true }; }
  }
  const shot = await cdp.send('Page.captureScreenshot', shotParams);
  await writeFile(outPath, Buffer.from(shot.data, 'base64'));
}

async function main() {
  banner('Ship Welder Portfolio Screenshot', ['CDP mobile emulation', 'Full-page homepage', 'Mobile + desktop', 'Writes Docs/screenshots']);
  if (!existsSync(DIST)) { error(`dist/ not found. Run npm run build first.`); summary({ outcome: 'failed', elapsedMs: Date.now() - started, counts: { errors: 1 } }); process.exitCode = 1; return; }
  const chrome = findChrome();
  if (!chrome) { warn('No Chrome/Chromium found. Set CHROME_PATH.'); summary({ outcome: 'skipped', elapsedMs: Date.now() - started, counts: {} }); return; }
  info(`Chrome: ${chrome}`);
  await mkdir(OUT, { recursive: true });
  const { server, port } = await serveStatic(DIST);
  const url = `http://127.0.0.1:${port}${PAGE}`;
  const shots = [
    { name: 'homepage-mobile.png', width: 390, height: 844, mobile: true },
    { name: 'homepage-desktop.png', width: 1440, height: 900, mobile: false }
  ];
  let done = 0;
  let child; let cdp;
  try {
    const launched = await launchChrome(chrome, 9333);
    child = launched.child;
    cdp = new CDP(launched.wsUrl);
    await cdp.ready();
    await cdp.send('Page.enable');
    for (const s of shots) { await captureOne(cdp, url, join(OUT, s.name), s); ok(`${s.name} (${s.width}x${s.height}${s.mobile ? ', mobile emulation' : ''}, full-page)`); done++; }
  } catch (e) { error(e.message || String(e)); }
  finally { if (cdp) cdp.close(); if (child) { try { child.kill(); } catch { /* ignore */ } } server.close(); }
  summary({ outcome: done === shots.length ? 'success' : 'partial', elapsedMs: Date.now() - started, counts: { screenshots: done, out: OUT } });
}

main().catch((e) => { error(e.stack || String(e)); summary({ outcome: 'failed', elapsedMs: Date.now() - started, counts: { errors: 1 } }); process.exitCode = 1; });
