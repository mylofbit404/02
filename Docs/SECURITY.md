# SECURITY.md

Static + zero-dependency + no secrets + no backend reduces attack surface. Issues + mitigations. Also see `PLAN.md` section 11. Not a substitute for a real audit on your deployed instance. No fabricated claims.

## Architecture security posture
- **No server code.** Output is static HTML/CSS + first-party JS. Nothing runs on a server per request. No SSR, no API routes, no serverless function, no database, no ORM, no session, no auth, no cookies, no CSRF, no file upload. 
- **No form backend.** Contact uses `mailto:` + `tel:`. No data sent by this site. `form-action 'none'`. No PII collected. 
- **No secrets.** No keys/tokens in repo; `.env` ignored; `.gitignore`; nothing secret in output; `llms.txt`/JSON-LD contain only public sample data; no server-only code. `SITE_URL` not secret. 
- **No external requests at runtime.** No third-party scripts/fonts/analytics/CDN/images. CSP `'self'`. No supply-chain JS. 
- **Zero dependencies.** No runtime + no build npm packages; `npm audit` 0; pinned Node; no postinstall; no native modules; lockfile; `npm ci`. 

## Threat model + issues + mitigations

### 1. XSS / injection
- **Issue**: data-driven content injected into HTML. 
- **Mitigation**: all content (JSON data, i18n, attributes, alt, JSON-LD, canonical, hrefs) HTML-escaped at build; no `innerHTML` from data; no `eval`; no `document.write`; no inline event handlers; **no inline scripts** (CSP `script-src 'self'`, no `unsafe-inline`, no `unsafe-eval`); `</script>` + `<`/`>`/`&` escaped in JSON-LD; output-encoded in HTML/attr/URL/JS. 
- **Issue**: `mailto:`/`tel:` injection. **Mitigation**: `tel` reduced to `+0-9`; `mailto` `.example`; no user-controlled URLs. 
- **Issue**: open redirect. **Mitigation**: no user-controlled redirect target; root redirect fixed to `/en/`; canonical fixed. 
- **Issue**: `javascript:` URLs. **Mitigation**: none generated; only `https`, `mailto`, `tel`, relative. 

### 2. Content spoofing / fabricated data
- **Issue**: fake identity/credentials. **Mitigation**: fictional sample, `sample:true`, `.example`, no fabricated testimonials/numbers/claims; no real PII; honesty labels; `llms.txt`. 

### 3. Clickjacking / framing
- `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'`. 

### 4. Transport
- HTTPS; `Strict-Transport-Security: max-age=31536000; includeSubDomains`. (Effective after first secure response; host TLS responsibility.) http->https. `upgrade-insecure-requests`. 

### 5. Security headers (set in `vercel.json`, `_headers`, `scripts/serve.mjs`, `Docs/DEPLOYMENT.md`)
```
Content-Security-Policy: default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; upgrade-insecure-requests
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: (no-cache HTML; immutable assets)
```
- `object-src 'none'`, `base-uri 'none'`, no `unsafe-eval`. `style-src 'self'` (no inline styles; no inline scripts). SRI not needed for self-hosted first-party. No `credentialless` COEP issue since no external resources. 

### 6. Privacy
- No cookies; no tracking; no analytics; no third-party; no PII; `localStorage` stores only `theme` (`light`/`dark`), no PII; `mailto` opens user's client; no cookies set; `Referrer-Policy`. `interest-cohort=()`. 

### 7. Supply chain
- Zero npm runtime + build deps; `npm audit` clean; pinned `.nvmrc`/`.node-version`/`engines`/`packageManager`; no `postinstall`; no remote code; no CDN; `.gitignore` excludes `node_modules`, `dist`, secrets, caches; no committing build output; no secrets; sanitized vendored reference markdown (no executable content) in `Docs/references/`. Screenshot tool uses local Chrome; not a project dep. 

### 8. Static-output integrity
- Built from `src/data` + `public`; content escaped; no runtime template injection; no server-rendered user input. 

### 9. 404 / unknown
- `404.html` `noindex`. No sensitive info on 404. Root redirect `noindex`. 

### 10. Availability / "won't die when idle"
- No app process to crash; no DB; no runtime OOM; no cold-start; nothing keeps a server alive; no external service needed to render; see `Docs/DEPLOYMENT.md`. 

## Known residual risks (honest; not fully mitigated)
- **Host/CDN trust**: relies on static host integrity + HTTPS + correct headers; can't control host. 
- **HTTPS/HSTS**: HSTS only after first secure response; host TLS. 
- **mailto/tel**: relies on user's mail/tel client; no on-site verification. 
- **No server**: can't rate-limit on-site; static host may. 
- **Sample data**: must be replaced with real + rechecked; media replaced; `.example` removed. 
- **Generated sample media**: replace with real licensed photos; verify license + no PII. 
- **No SRI**: self-hosted first-party only. 
- **No service worker** (no offline cache; no SW security concern). 
- **`localStorage` theme**: only non-PII; can throw in restricted mode; wrapped in try/catch. 
- **`style-src 'self'`**: no inline styles; inline SVG attributes not `style`. 
- **No CSP nonce**: uses external scripts + no inline; `'self'`. 
- **No form**: no on-site spam; `mailto` can still receive spam in user's inbox. 
- **`translate="no"`** only on brand/code. 
- **No fabricated claims**: re-check content. 
- **CORP/COOP**: `same-origin`; no cross-origin embeds. 

## Security hygiene checklist
- [x] No secrets; `.gitignore`; `.env` example only; no logging secrets. 
- [x] No external runtime; no third-party JS. 
- [x] CSP + headers; no inline script; no `unsafe-*`. 
- [x] Output encoding; no `innerHTML`; no `eval`. 
- [x] `noindex` 404; no PII; sample `.example`. 
- [x] HTTPS + HSTS; `X-Content-Type-Options`; `X-Frame-Options`; `Referrer-Policy`; `Permissions-Policy`. 
- [x] `npm audit` 0; zero deps; pinned; no postinstall; `npm ci`. 
- [x] No open redirect; safe URLs. 
- [x] No cookies; no tracking. 

## Re-verify
```bash
npm audit --audit-level=high
npm ci && npm run build
# inspect emitted dist/ for no secrets, no inline scripts, no external URLs
```
Recommended on deploy (not added unsolicited): Dependabot/Renovate; `npm audit` in CI; security header check; `npx lighthouse ... --only-categories=best-practices`; no secret scanning bypass.
