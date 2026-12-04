import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, resolve, extname } from 'node:path';
import { banner, info, ok, warn, summary } from './lib/banner.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DIST = join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';

const started = Date.now();

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.gif': 'image/gif',
  '.avif': 'image/avif', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; upgrade-insecure-requests"
};

function safeJoin(root, urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const p = normalize(join(root, decoded));
  if (!p.startsWith(root)) return null;
  return p;
}

const server = createServer(async (req, res) => {
  try {
    let pathname = (req.url || '/').split('?')[0];
    if (pathname.endsWith('/')) pathname += 'index.html';
    let file = safeJoin(DIST, pathname);
    if (!file) { res.writeHead(403, SECURITY_HEADERS); res.end('Forbidden'); return; }
    try {
      const s = await stat(file);
      if (s.isDirectory()) file = join(file, 'index.html');
    } catch { /* fall through */ }
    let body;
    try { body = await readFile(file); }
    catch {
      // clean URL: try /<path>/index.html
      try { body = await readFile(join(DIST, pathname, 'index.html')); file = join(DIST, pathname, 'index.html'); }
      catch {
        const nf = await readFile(join(DIST, '404.html')).catch(() => Buffer.from('Not found'));
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS });
        res.end(nf);
        return;
      }
    }
    const ext = extname(file).toLowerCase();
    const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', ...SECURITY_HEADERS };
    if (/\.(css|js|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|avif)$/i.test(ext)) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    else headers['Cache-Control'] = 'no-cache';
    const compressible = /^(text\/|application\/(javascript|json|xml|manifest\+json)|image\/svg)/.test(headers['Content-Type']);
    const acceptsGzip = (req.headers['accept-encoding'] || '').includes('gzip');
    if (compressible && acceptsGzip) {
      headers['Content-Encoding'] = 'gzip';
      headers['Vary'] = 'Accept-Encoding';
      res.writeHead(200, headers);
      res.end(gzipSync(body));
      return;
    }
    res.writeHead(200, headers);
    res.end(body);
  } catch (e) {
    res.writeHead(500, SECURITY_HEADERS);
    res.end('Server error');
  }
});

banner('Ship Welder Portfolio Serve', [
  'Zero-dependency static file server',
  'Serves dist/ with security headers',
  'No build framework, no runtime'
]);

server.listen(PORT, HOST, () => {
  ok(`Serving ${DIST}`);
  info(`http://localhost:${PORT}`);
  info('Press Ctrl+C to stop. Nothing runs when idle.');
});

process.on('SIGINT', () => {
  summary({ outcome: 'stopped', elapsedMs: Date.now() - started, counts: {} });
  server.close(() => process.exit(0));
});
