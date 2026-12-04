# DEPLOYMENT.md

Zero-dependency static output in `dist/`. Deploys to Vercel free tier + any server + any machine + low-spec VPS. Nothing to keep alive. No DB. No secrets. No runtime. 

## Build
Node >=18 (recommended stable **22 LTS**; tested on 26). `npm ci && npm run build`. Output `dist/`. `SITE_URL=https://your-domain npm run build`. No `node_modules` needed to serve output. 

## Vercel free tier
- `vercel.json`: `buildCommand: node scripts/build.mjs`, `outputDirectory: dist`, `cleanUrls`, `trailingSlash`, security headers + cache. `framework: null`. No function. No serverless. Static served from edge CDN. Free tier. 
- Connect GitHub repo; push; Vercel builds. No env secrets required. `SITE_URL` optional env. 
- `npm run build` no extra. `npm ci`. 
- No `@vercel/*` package. No vercel adapter. No functions. 

## Any server / any machine
Serve `dist/` with anything static: 
- **nginx**: `root .../dist; try_files $uri $uri/ /404.html;` + gzip + cache + headers (snippet below). 
- **Caddy**: `root * dist; file_server; try_files {path} {path}/index.html`. 
- **Python**: `python3 -m http.server -d dist`. 
- **Node (zero-dep)**: `npm run serve` (`scripts/serve.mjs`, security headers + gzip + cache + 404). 
- **No Node on server**: only static files; Node needed only at build. 
- **GitHub Pages / Netlify / Cloudflare Pages / S3+CDN**: upload `dist/`. `_headers` for Netlify/CF; `vercel.json` for Vercel. 

### nginx snippet
```nginx
server {
  listen 80; root /var/www/ship-welder/dist; index index.html;
  location / { try_files $uri $uri/ /404.html; }
  location ~* \.(css|js|png|jpg|jpeg|webp|svg|ico|woff2?)$ { expires 1y; add_header Cache-Control "public, max-age=31536000, immutable"; }
  add_header X-Content-Type-Options nosniff;
  add_header X-Frame-Options DENY;
  add_header Referrer-Policy strict-origin-when-cross-origin;
  add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()";
  add_header Content-Security-Policy "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; upgrade-insecure-requests";
  gzip on; gzip_types text/plain text/css application/javascript application/json image/svg+xml application/xml;
}
```
(HSTS + HTTPS at TLS terminator.)

## Low-spec VPS
~0 idle CPU/RAM; tiny disk; static; no DB; no app runtime; no background job; no `node_modules` to serve. `nginx`/`caddy`/`python3 -m http.server`. Build elsewhere, copy `dist/`. 

## "Will not die when no one visits"
- No server-side runtime to spin down; no cold start; no DB; no external service needed to render; no keep-alive; no cron; no warm-up; no memory leak; nothing runs when idle. 
- Vercel: static output; no function; no idle cost; no quota burned idle; scales to zero. 
- Only failure is static host downtime; no application crash. 
- Footer year = client + build; no server job. 

## Cache + headers
See `vercel.json`, `public/_headers`, nginx. Immutable assets; `no-cache` HTML. Security headers (`Docs/SECURITY.md`). 

## Secrets
None. `.gitignore`. No `.env` committed. `SITE_URL` not secret. 

## `.gitignore` for GitHub
Full file. Ignores node_modules, dist, build, .vercel, .env, caches, logs, OS, editor. Source + public + Docs + configs committed. 

## Rollback
Static; re-deploy previous `dist/` or revert commit + rebuild. 

## No package vulnerabilities
Zero deps; `npm audit` 0; pinned stable Node; `npm ci`; no postinstall; see `Docs/SECURITY.md`. Re-run `npm audit` on upgrade. 

## Any machine reproducibility
No native modules; Node stdlib only; output plain files; `.nvmrc`. No global requirements beyond Node (+ Chrome only for optional screenshot script; not for build/serve). 
