# PLAN.md

Project: Ship Welder Personal Portfolio
Type: Static personal portfolio website (non-CLI, no backend, no database)
Owner: single operator, private repo
Status: build plan, then full implementation

This file is the master plan. Every other markdown file lives in `Docs/`. Only `PLAN.md` and `README.md` sit at the project root.

## 0. One-paragraph answer to the brainstorm

For a lightweight, fast, SEO and GEO optimized personal portfolio that runs on a low-spec VPS, on Vercel free tier, and on any machine, with no traffic it still costs nothing and nothing goes down, the best tech stack is a **zero-dependency static site**. No frontend framework, no runtime, no database, no server code, no external requests. A small Node script reads JSON data sheets plus HTML/CSS templates and emits plain static files into `dist/`. Static hosting scales to zero, has no cold start, no idle cost, nothing to keep alive, and there is no package tree to audit. Semantic HTML + one CSS file + a few lines of vanilla JS give the best PageSpeed and accessibility scores. i18n is real per-locale pages (`/en/`, `/id/`) with `hreflang`. Themes are CSS variables + `prefers-color-scheme`. Media lives in `public/media` and is swapped by replacing files. Node is only needed at build time, and only the generated `dist/` is deployed.

If a framework is preferred, the closest equivalents are **Astro** (static output, islands, zero JS by default) or **Eleventy**. They produce the same static output but add a dependency tree and a build step. This project deliberately chooses zero dependencies to make "no vulnerability found on audit" and "runs on any machine" trivially true. See `Docs/DESIGN-SYSTEM.md` and `Docs/DEPLOYMENT.md`.

## 1. Hard requirements checklist

- [x] Lightweight + fast; small payload; no runtime framework
- [x] SEO optimized (semantic HTML, title/description, canonical, OpenGraph, Twitter, JSON-LD, sitemap, robots, hreflang, crawlable full HTML, no JS-only content, accessible names, image alt + dimensions, `noindex` on 404)
- [x] GEO optimized (Generative Engine Optimization; see section 8)
- [x] Suitable for low-spec VPS; nothing to keep alive; static files only; tiny footprint
- [x] Vercel free tier; also GitHub Pages / Netlify / Cloudflare Pages / any static host
- [x] Runs on any machine / any server; output is plain HTML+CSS; optional zero-dep `npm run serve`
- [x] "Will not die when no one visits": no server process, no DB, no cron, no cold start, scales to zero, zero idle cost (see section 9)
- [x] Mobile + desktop version; mobile-first responsive; real breakpoints; no horizontal overflow; 44px tap targets
- [x] Indonesian + English; per-locale static pages `/id`, `/en`; hreflang + x-default; auto-detect note; user toggle; `<html lang>`; localized content; no untranslated strings; `Intl` for dates/numbers (see `Docs/I18N.md`)
- [x] Real sample media (not placeholder); original self-authored sample media (real files, no fabricated photos / no AI avatar / no real persons / no license issues; image generation unavailable in env, see `Docs/MEDIA.md`); real favicon; real OG image; no "lorem"; no broken images (see `Docs/MEDIA.md`)
- [x] All media replaceable by replacing a file in a folder, not by editing code; stable file names; documented (`Docs/MEDIA.md`)
- [x] Uses setup from the 4 referenced repos (see section 3 + `Docs/DESIGN-SYSTEM.md` + `Docs/references/`)
- [x] All `.md` in `Docs/` except `PLAN.md` + `README.md`
- [x] Screenshots (homepage mobile + desktop) in `Docs/screenshots/`, referenced in `README.md` after Usage (see section 12)
- [x] Security issues listed (see section 11 + `Docs/SECURITY.md`)
- [x] High PageSpeed (mobile + desktop) targets + how to verify (see section 10)
- [x] No 'Testimonials' page
- [x] Footer on every page; footer contains ONLY: website purpose, name, year auto sync (current year, computed at runtime + build); nothing else (see section 7)
- [x] Personal portfolio
- [x] Data sheet for all content + media (JSON), no hardcoded inline content in markup (see `Docs/CONTENT-MODEL.md`, `src/data/`)
- [x] Sample people data (fictional, labeled `sample`, not placeholder, no real PII)
- [x] Light + dark themes; `prefers-color-scheme`; persisted choice; `color-scheme`; `theme-color` (see `Docs/ACCESSIBILITY.md`)
- [x] UI/UX care: text, layout, design, rules, animation, shape, background (see `Docs/DESIGN-SYSTEM.md` + section 4)
- [x] Easy deploy to Vercel free tier + any server/machine (see `Docs/DEPLOYMENT.md`, `vercel.json`)
- [x] `.gitignore` for GitHub deploy (see section 14 + `.gitignore`)
- [x] All packages stable; pinned; **zero runtime + zero build dependencies**; `npm audit` clean (see section 13)

## 2. Tech stack

### Chosen

- **Output**: pure static HTML5 + one CSS file + tiny deferred vanilla JS (no framework)
- **Build**: Node.js (>=18, tested on 26; recommended LTS 22) + a single zero-dependency script `scripts/build.mjs` (Node stdlib only: `node:fs`, `node:path`, `node:url`)
- **Templating**: string templates in `scripts/`, data from `src/data/*.json`; no template engine dependency
- **Styling**: hand-written CSS custom properties; system font stack (no external fonts, no font-loading shift, fastest); no CSS framework
- **JS**: `public/scripts/app.js` deferred; theme toggle + footer-year auto sync + `aria-current`; progressive enhancement; works without JS
- **Data**: JSON data sheets in `src/data/`
- **i18n**: `src/data/i18n/en.json`, `src/data/i18n/id.json`; per-locale output; no runtime i18n library
- **Images**: static files in `public/media/`; generated responsive `srcset` variants; `loading=lazy`, `decoding=async`, explicit `width`/`height`, `<picture>` + WebP where available
- **SEO/GEO artifacts**: `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, JSON-LD, `manifest.webmanifest`, generated at build
- **Hosting**: static; `vercel.json`; `_headers` (Netlify/Cloudflare); optional zero-dep `scripts/serve.mjs`; optional nginx snippet in `Docs/DEPLOYMENT.md`
- **Version control**: `.gitignore`; pinned `.nvmrc` + `packageManager` + `engines`

### Considered and rejected (for this brief)

- **Next.js / Nuxt / SvelteKit / Remix**: full framework + large dependency tree; SSR/ISR not needed; hurts "any machine" + "zero-vuln audit" + low-spec; overkill for a portfolio. (Next can `output: 'export'`, but still heavy.)
- **Astro / Eleventy**: excellent static output, but adds packages to audit. Kept as documented fallback in `Docs/DEPLOYMENT.md`.
- **Pure hand-written static HTML with no build**: simplest, but duplicates every page per locale and cannot guarantee JSON-LD/sitemap consistency from a data sheet. The tiny zero-dep Node build gives data-driven + i18n with no added dependency.
- **WordPress / any CMS + DB**: server + DB + runtime; idle cost; attack surface; not low-spec friendly; conflicts with "nothing to keep alive". No.
- **SPA (React/Vue/Angular) with no SSR**: bad SEO + GEO, slow first paint, JS-dependent. No.
- **CDN fonts / external scripts / analytics / maps**: external requests hurt speed + privacy + "works any machine". No. (Could self-host a font; system stack chosen for speed.)
- **Testimonials page**: explicitly removed.

### No "dies when idle" design

No server-side runtime to spin down, no DB connection, no websocket, no cron, no warm-up, no rate-limit state. Static files are served from disk or a CDN. With zero traffic, resource use is ~0. On Vercel, static output is served from the edge with no function invocation. On a low-spec VPS, `nginx`/`caddy`/`python3 -m http.server` serving `dist/` needs minimal RAM/CPU and no background job. The only scheduled concern, current-year in footer, is handled client-side + at build, not by a server job. (See section 9.)

## 3. Applied setup from the referenced repos

Sources fetched + adopted; copies vendored under `Docs/references/`; full mapping in `Docs/DESIGN-SYSTEM.md` + `Docs/ATTRIBUTION.md`.

1. **voltagent/awesome-design-md** (`DESIGN.md` format, Stitch spec): produce `Docs/DESIGN-SYSTEM.md` (and design tokens) with sections: Visual Theme & Atmosphere, Color Palette & Roles, Typography, Components, Layout, Depth & Elevation, Do/Don't, Responsive, Agent Prompt Guide. Tokens as CSS variables. The design language is authored for THIS brand (not cloned); no violet/lavender.
2. **pbakaus/impeccable**: core principles + `craft-floor.md`. Adopted: finish the job; no hedging; verify rendered result at shipped sizes; contrast body/placeholder >=4.5 large>=3; spacing (tight groups, generous separation, more above heading); measure 65-75ch; balanced headings; tracking floor -0.04em; motion = one authored moment not identical scroll-fades; states (hover/disabled/loading/error/empty); theme browser surfaces (selection, scrollbar, focus, underline, tabular nums); real content + working controls. Bans adopted: no kicker/eyebrow above heading, no gradient text, no glass as decoration, no one-sided accent bar, no hard offset shadow, no mono-as-costume, no Unicode/emoji icons (use authored SVG), no fabricated content. Mode = **Experience** + **Read** for portfolio/projects (artifact leads; interface recedes). Product truth + real media. Produce `Docs/PRODUCT.md`. Kind = personal service.
3. **leonxlnx/taste-skill** (`design-taste-frontend`, tasteskill 2.5.1): anti-slop. Adopted applicable house rules for a NON-tech personal service (no shader/WebGL/one-screen-only requirement, because lightweight + PageSpeed + user explicitly override): plain copy in own voice; equal left+right edges; hover micro-interactions (linked card lift 2px, photo zoom 1.02 inside frame, button step + press, underline draw); no caption/apology/label under images (license/source notes in `Docs/MEDIA.md`, not in page; user footer constraint overrides taste-skill footer-credit line); real (not placeholder) media + original replaceable sample + no stock-as-own; no invented reviews/quotes/customers/figures; no violet; no stock passed off as client's own; contacts sample + `.example`; keyboard + focus ring + `scroll-margin-top`; skip link; landmarks; `lang`, title, description, share tags; one button style; one card style; heading scale. NOT adopted: heavy kit, shaders, WebGL, scroll-jacking, parallax, mandatory one-section-per-screen, mandatory dealt moments, Google-Fonts pairing, `.taste-skill` gate harness (kept lightweight; equivalent checks in `Docs/ACCESSIBILITY.md` + verification section). Reason logged in `Docs/DESIGN-SYSTEM.md`.
4. **vercel-labs/agent-skills / web-design-guidelines** (v1.1.0, bundled `command.md`, pinned upstream `434b7f9`): full Web Interface Guidelines compliance. Adopted checklist (accessibility, focus, keyboard, semantic HTML, hierarchical headings, skip link, `aria-label`, `alt`, `aria-hidden`, `aria-live`, `focus-visible`, `scroll-margin-top`, labels, `autocomplete`, correct `type`, no blocked paste, `inputmode`, spellcheck off for codes/emails, `touch-action`, `-webkit-tap-highlight-color`, `overscroll-behavior`, safe areas, no `outline:none`, `color-scheme`, `theme-color`, `translate="no"`, `Intl.*`, hover/active/focus, active voice, specific labels, `…` not `...`, curly quotes, `&`, no `user-scalable=no`, `<button>` vs `<a>`, no `div` click handlers, explicit image `width`/`height`, lazy/priority, `prefers-reduced-motion`, transform/opacity only, no `transition: all`, `tabular-nums`, `text-wrap:balance`, `min-w-0`, `overflow-x` contained, `content-visibility` for long lists, `prefers-reduced-motion`, dark `color-scheme`, native select colors). No forms-submit backend; contact uses `mailto:` + `tel:`. (Full source in `Docs/references/`.)

Also applied local **antislop** family + **uiux** + **frontend-frameworks** + **javascript-development** + **documentation** standards (no emoji, no em dash, no AI buzzwords, no fabricated claims, real/verifiable, functional completeness, empty/loading/error states, WCAG AA, keyboard, dark+light, reduced motion, no testimonials, footer minimal, README structure, status hygiene).

## 4. Design system (UI/UX, text, layout, animation, shape, background, rules)

Full detail in `Docs/DESIGN-SYSTEM.md`. Summary:

### Design read (required)
Personal ship-welder portfolio. Audience: shipyards, marine repair, structural steel fabricators, hiring. Mood: grounded, precise, calm, trustworthy, industrial. Palette source: shipyard steel + welding-arc orange + paper-steel neutrals, hand-tuned for WCAG AA in BOTH light and dark, not AI-default blue/purple, no violet. Identity motif: fine hairline rules + a short accent "weld seam" mark + monospaced technical labels for credentials/processes + square (sharp) shapes. Kind: personal service. **Mode: Experience + Read.**

### Dials (antislop; declared)
- **ENERGY = 2 (Balanced)**: calm, crafted, industrial; restrained, not flashy; not sterile.
- **RHYTHM = 2 (Consistent with breaks)**: stable grid, generous section breaks, varied composition per section, no repeated identical cards.
- **MOTION = 2 (Balanced, conservative)**: hero entrance once; hover micro-interactions; focus; reduced-motion kills all; NO parallax, NO scroll-jacking, NO infinite loops, NO shader/WebGL, NO `transition:all`, transform/opacity only, compositor-friendly, exponential ease-out; respects `prefers-reduced-motion`; no scroll-fade on every section (impeccable/taste ban). One authored moment per page max. (See `Docs/DESIGN-SYSTEM.md` motion.)

### Color (roles, AA in light + dark; verified)
- `--bg`, `--bg-soft`, `--surface`, `--ink`, `--ink-muted`, `--hairline`, `--hairline-strong`, `--accent` (welding orange), `--accent-contrast`, `--steel` (shipyard blue, links/info), `--danger`, `--focus`, `--selection`. No violet. Semantic colors only. Body/placeholder >=4.5:1; large>=3:1; component boundary>=3:1. (Token values + measured ratios in `Docs/DESIGN-SYSTEM.md`.)

### Typography
- System font stack (no external fonts; fastest; any machine; no shift; no extra request). Display = same sans, weight 700, `text-wrap:balance`, tracking floor -0.04em, sentence case; body 1rem/1.6, measure 65-75ch; mono `ui-monospace` only for code/credentials/technical data; `tabular-nums` for numbers; `…` not `...`; curly quotes; `&` where tight. No `user-scalable=no`; resizable to 200%.

### Layout / shape
- Mobile-first; single column base; real breakpoints where content breaks; `clamp()` fluid spacing; equal left/right edges; max width ~72rem; `min-width:0`; no horizontal scroll at 320px; `overflow-x` contained; safe-area insets; 44x44px targets + spacing; semantic landmarks; skip link; `scroll-margin-top`. Shape: sharp 0-4px radius scale, hairline borders, no nested cards, no pill-everything; shadow only as elevation (offset+soft blur), no hard offset, no glow, no glass. Background: solid token colors, optional subtle texture ONLY with identity purpose; no blueprint grid slop, no gradient slop, no glassmorphism. No one-sided accent bar; full border or tint or leading label.

### Animation
- See `Docs/DESIGN-SYSTEM.md`. CSS only; `prefers-reduced-motion`; `@media (prefers-reduced-motion: reduce)`; `will-change` sparingly; no autoplaying media; nothing loops >5s without pause; under reduced motion everything rests + visible.

### Copy / content
- No emojis. No em dash. No AI buzzwords (unlock, elevate, seamless, robust, cutting-edge, leverage, synergy, "elevate", etc.). Active voice. Specific labels ("Contact the welder" not "Continue"). Own voice; no filler; no "Certainly!/I hope this helps/Let me know". No fabricated numbers/stats/testimonials; labeled sample. No "Trusted by" logo bar. No navbar links to non-existent pages. No `lorem`. Personal + factual. Bilingual.

## 5. Information architecture (no Testimonials)

Locales: `/en`, `/id` (English + Indonesian). Root `/` = small static redirect to `/en/` (noscript fallback link; `hreflang`). 

Pages (each localized, each full static HTML, canonical + hreflang + OG + JSON-LD):

1. **Home** `/en/`, `/id/` - hero (name + role + one hard fact + primary action), purpose, featured projects (links), credentials summary, contact CTA. 
2. **About** `/en/about/`, `/id/about/` - story, values, safety, process, what you get, availability.
3. **Projects** `/en/projects/`, `/id/projects/` - work samples grid; each project links to detail.
   - **Project detail** `/en/projects/<slug>/`, `/id/projects/<slug>/` - per-project facts + media.
4. **Credentials** `/en/credentials/`, `/id/credentials/` - certifications + welding processes + equipment + safety + training. (No 'Testimonials'.)
5. **Contact** `/en/contact/`, `/id/contact/` - email, phone (sample), location, availability, `mailto:`/`tel:`; no backend; no personal data collection.
6. **404** `/404.html` (+ localized in-message; `noindex`).

Removed: no Testimonials page. No pricing. No blog (content in pages + `llms.txt`).

Footer (every page, localized, minimal): only purpose + name + year. See section 7.

## 6. Data model + data sheets (no hardcoded content; no placeholders)

All content + media references come from `src/data/*.json`. Markup never hardcodes copy/media paths. Sample person = fictional, complete, `sample: true`, no real PII. See `Docs/CONTENT-MODEL.md`.

- `src/data/site.json`: `name`, `siteName`, `purpose`, `url`, `locales`, `defaultLocale`, `theme`, `og`, `contact`, `twitter`, `sameAs`, `geo`, `lang`, `license`, `footerYearStart`, `organization`. 
- `src/data/profile.json`: fictional welder persona; `name`, `role`, `tagline`, `bio`, `portrait`, `location`, `languages`, `contact`, `yearsExperience`(sample/optional), `availability`, `strengths`, `values`, `safety`, `process`, `sample:true`. 
- `src/data/projects.json`: array; `slug`, `title{en,id}`, `summary`, `body`, `role`, `scope`, `material`, `processes`, `location`, `year`, `media[]`, `hero`, `sample:true`. 
- `src/data/certifications.json`: array; `name`, `issuer`, `code`, `level`, `sample:true`. 
- `src/data/skills.json`: `processes` (SMAW/GMAW/FCAW/GTAW...), `materials`, `positions`, `equipment`, `sample:true`. 
- `src/data/i18n/en.json`, `src/data/i18n/id.json`: every UI string localized; no untranslated keys; `meta` per page per locale.
- Media registry: stable paths under `public/media/...`; `alt` per locale in data; replaceable by overwriting file (see `Docs/MEDIA.md`).

No backend, no DB, no secrets. `.env` not needed; `SITE_URL` optional env at build.

## 7. Footer (exact contract)

On every page, localized. Footer contains ONLY three things:
1. **purpose**: one short line about website purpose.
2. **name**: the person/site name.
3. **year auto sync**: current year; `<span data-year>` set by tiny JS to `new Date().getFullYear()` + build-time fallback + JSON-LD; no hardcoded stale year.
NOTHING else: no links, no nav, no social, no language toggle, no theme toggle, no address, no legal extra. (Theme + language live in header.) 

## 8. SEO + GEO (detailed in `Docs/SEO-GEO.md`)

### SEO
- Full static HTML for every page/locale; no JS needed to read content; canonical; robots; sitemap index + per-locale; `hreflang` (`en`, `id`, `x-default`); `lang`; `dir`; `og:*` (`og:type`, `og:title`, `og:description`, `og:url`, `og:image` 1200x630 + alt + width/height, `og:locale`, `og:locale:alternate`, `og:site_name`); Twitter `summary_large_image`; `meta name=description`; `meta name=robots`; `meta name=theme-color` (light+dark); `manifest.webmanifest`; `apple-touch-icon`; `favicon.ico` + `favicon.svg`. Title pattern `Page | Name`. Real `<img alt>`. No keyword stuffing. `translate="no"` on brand/code. `scroll-margin-top`. `noindex` on 404 + redirect page.
- JSON-LD `@graph`: `WebSite`, `Person`, `WebPage`, `BreadcrumbList`, `ImageObject`, `ProfilePage`, `ContactPage`, `FAQPage` (only real Q&A, no generic questions). `inLanguage`. `@id`. (No `Organization` claims that aren't real; no `Review`/`AggregateRating` since no testimonials + no fabricated numbers.)

### GEO (Generative Engine Optimization)
- Crawlable, factual, self-contained semantic HTML; answer-first; clear entity (`Person`, `name`, `jobTitle`, `knowsAbout`, `hasCredential`, `memberOf`, `workLocation`, `address`, `sameAs`); explicit `about`; `llms.txt` + `llms-full.txt`; `robots.txt` permits search + AI crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot`, `Bingbot`, etc.); sitemap; real provenance; consistent naming; `published`/`modified` where known; no client-only rendering; no paywall; no invented facts; quotable structured sections; `lang` alternates; `llms.txt` in both languages; schema.org `inLanguage`. See `Docs/SEO-GEO.md`.

## 9. "Will not die when no one visited" (idle / zero-traffic / cold-start)

- Static output; no server runtime; no DB; no background worker; no keep-alive ping; no warm-up request; no memory resident process requirement beyond the web server serving files.
- Vercel free tier: static output served from CDN; no serverless function => no cold start; idle projects are not "kept alive" because nothing needs to be; no minute quota burned when idle; no traffic => no cost; scales to zero. (Free-tier has no always-on requirement for static.)
- Low-spec VPS: serve `dist/` with `nginx`/`caddy`/`python3 -m http.server`; ~0 idle CPU/RAM; tiny disk; no DB. Nothing runs when no one visits. "Will not die" = nothing can go down except the static host itself; no application crash, no DB lock, no runtime OOM, no cold-start latency, no external API dependency at request time.
- Footer year uses client JS + build-time value; no server job needed. No external runtime calls. No third-party service required to render.

## 10. PageSpeed (high mobile + desktop) + verification

### Targets
- Lighthouse (mobile + desktop): **Performance 100 (goal; realistically 95+)**, Accessibility 100, Best Practices 100, SEO 100. CLS ~0; LCP < 2.0s; INP < 200ms; TTI/ TBT ~0. (Report honestly: we verify what we can; if a real Lighthouse run isn't available in the environment, mark `[WARN] unverified` + give exact command. No fabricated score.)

### How we get it
- No runtime framework; no external requests; no fonts to download; one CSS file; tiny deferred JS; no analytics.
- Critical CSS single file; `<link>` preload hero image; `fetchpriority`; explicit `width`/`height` (no CLS); responsive `srcset` + WebP + `loading=lazy` (hero not lazy); `decoding=async`; no layout shift; `content-visibility` for long lists; `prefers-reduced-motion`.
- No large JS; no `transition:all`; compositor-only animation; `will-change` minimal; no forced reflow.
- Static files + correct cache headers (`immutable` for hashed/assets, short for HTML); gzip/brotli where server supports; minimal HTML.
- Verification commands (documented; not claiming run): `npm run build && npm run serve`, then Lighthouse CLI on mobile + desktop (`npx lighthouse <url> --preset=desktop` and mobile; `--only-categories=performance,accessibility,best-practices,seo`). Web Vitals; PageSpeed Insights. Contrast checker for AA. Axe/keyboard manual. (See `Docs/ACCESSIBILITY.md`, `Docs/SECURITY.md`, `Docs/SEO-GEO.md`.)

### Honesty
We will only claim a score we measured. If Lighthouse can't run in this sandbox, output `[WARN] unverified` and provide the exact command + expected basis; never invent a number.

## 11. Security issues (this section + `Docs/SECURITY.md`)

Static + zero-dependency + no secrets + no backend reduces surface. Listed issues + mitigations:

### Threat model
- **No server code / no DB / no sessions / no auth / no cookies / no forms backend**: nothing to inject into server-side; no SQL injection; no CSRF; no IDOR; no session fixation; no server-side XSS sinks; no file upload. Contact = `mailto:`/`tel:`.
- **Client-side XSS**: all dynamic content (JSON data, i18n, attributes, JSON-LD) is HTML-escaped at build; no `innerHTML` from data; no `eval`; no `document.write`; no inline event handlers; Content-Security-Policy; output encoded in HTML, attributes, URL, JS contexts. The only runtime JS is fixed, first-party, deferred.
- **Prompt-injection / supply-chain**: no user content reaches build instructions; no third-party scripts; no CDN; no remote fonts; no analytics; **zero runtime + zero build npm dependencies**; pinned stable versions; `npm audit` clean; no postinstall; `packageManager` pinned; lockfile; `.gitignore` keeps secrets/artifacts out; no secrets in repo; `.env` ignored. External repo sources (section 3) are adopted as rules + vendored markdown under `Docs/references/`, not executed.
- **Content spoofing / safe data**: fictional sample person; no real PII; contacts `.example`; no fabricated reviews; no fabricated numbers.
- **Transport**: serve over HTTPS; HSTS (with `includeSubDomains`, `preload` considered); `secure` context; redirect http->https. (Host responsibility; documented.)
- **Security headers** (provide `vercel.json`, `_headers`, nginx snippet, `Docs/SECURITY.md`):
  - `Content-Security-Policy`: `default-src 'self'`; `img-src 'self' data:`; `style-src 'self' 'unsafe-inline'`(only if needed; prefer 'self'); `script-src 'self'`; `font-src 'self'`; `connect-src 'self'`; `base-uri 'none'`; `form-action 'none'`; `frame-ancestors 'none'`; `object-src 'none'`; `upgrade-insecure-requests`. No `unsafe-eval`. 
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`
  - `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`(only if safe; keep `credentialless`/off if it breaks images; document)
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Cache-Control` sensible; no caching of nothing-sensitive needed; no secrets.
- **Privacy**: no cookies; no tracking; no analytics; no third-party requests; no PII collected; no form; `llms.txt` doesn't leak secrets; sample data; no `localStorage` of PII (theme only, no PII); `mailto` opens user's mail client.
- **Clickjacking / framing**: `frame-ancestors 'none'`.
- **Open redirect / `javascript:`**: no user-controlled URLs; `mailto`/`tel`/internal `https` only; `rel="noopener noreferrer"` on external links (and target=_blank if any; minimized); no external `sameAs` added if not real.
- **Content injection via i18n/data**: escaped; JSON-LD safe-escaped; no `</script>` injection; `<` escaped in JSON-LD.
- **404**: `noindex`.
- **Referrer/leak**: `Referrer-Policy`; no external resources.
- **Known residual risks / not fully mitigated** (honest): host CDN/edge provider trust; HTTPS relies on host; HSTS only after first secure response; `mailto`/`tel` rely on user's client; no form => no spam on-site; sample data must be replaced with real info + re-checked; generated sample media must be replaced; no CSP nonce (scripts are external 'self'); `style-src` minimal; subresource integrity not needed for self-hosted first-party assets; no service worker (no offline cache security concern); no DNS rebinding protection beyond host; `localStorage` theme only.
- **Audit**: `npm audit` => zero dependencies => nothing to find; `npm audit --audit-level=high`; no `node_modules` shipped; lockfile; stable Node LTS; documented re-audit steps + Dependabot/Renovate suggestion (user-applied; not added as unsolicited). (See section 13.)

## 12. Screenshots

- `Docs/screenshots/homepage-mobile.png` (mobile, e.g. 390x844)
- `Docs/screenshots/homepage-desktop.png` (desktop, e.g. 1440x900)
Captured from the built homepage (`/en/`) in both... (screenshot of homepage; light theme default; note dark variant available). Referenced in `README.md` **after** the Usage section under a `## Screenshots` heading. Generated with headless Chromium + `scripts/screenshot.mjs`. No emoji in docs. No em dash.

## 13. Packages + audit ("no vulnerability found; stable version")

- **Runtime dependencies: none.** **Build dependencies: none.** `package.json` `dependencies: {}`, `devDependencies: {}`. Only Node stdlib. 
- `npm audit` => `found 0 vulnerabilities`. `npm audit --audit-level=high`. No `node_modules` in output; `.gitignore`. `npm ci`. 
- Node pinned: `.nvmrc`, `.node-version`, `engines.node`, `packageManager`. Recommended stable Node **22 LTS** (works on 18+; tested on 26). No postinstall scripts. No native modules. 
- No emojis anywhere in generated code/docs. No em dash. No placeholder text. No fabricated claims. 
- The optional screenshot tool uses locally installed Chrome/Chromium; it is NOT a project dependency and NOT added to `package.json`. Build/screenshot are verification only.

## 14. `.gitignore` (GitHub deploy)

Ignore: `node_modules/`, `dist/`, `build/`, `.next/`, `.vercel/`, `.output/`, `.astro/`, `.cache/`, `.env`, `.env.*` (keep `.env.example`), `*.log`, `npm-debug.log*`, `.DS_Store`, `Thumbs.db`, `.idea/`, `.vscode/`, `*.tsbuildinfo`, `coverage/`, `.nyc_output/`, `.taste-skill/`, `.impeccable/`, `.agents/` generated caches, `screenshots-tmp`, `*.tmp`, secrets. Keep source + `public/` + `src/` + `Docs/` + `package.json` + `package-lock.json` + `.nvmrc` + `vercel.json`. (Full file.) 

## 15. Verification (honesty)

- `npm run build` -> success, outputs `dist/`. (Run + verify in sandbox.)
- Contrast checks both themes via provided checker + own recompute; report measured ratios. (No claim without running.)
- `npm audit`. (Report result; if offline, say couldn't reach registry but zero deps.)
- Screenshots captured + inspected. (Report.)
- PageSpeed/Lighthouse: attempt; report measured or `[WARN] unverified`. 
- Report files created + what was verified vs not. No fabricated claims. RULES status tags. No emoji. No em dash.

## 16. Page-by-page + i18n + media + docs map

See `Docs/`. `Docs/DESIGN-SYSTEM.md`, `Docs/PRODUCT.md`, `Docs/CONTENT-MODEL.md`, `Docs/MEDIA.md`, `Docs/I18N.md`, `Docs/SEO-GEO.md`, `Docs/ACCESSIBILITY.md`, `Docs/SECURITY.md`, `Docs/DEPLOYMENT.md`, `Docs/ATTRIBUTION.md`, `Docs/references/`. `README.md` (11 required sections + Screenshots). `PLAN.md`. 

## 17. Build order

1. PLAN.md (this file)
2. scaffold zero-dep package + configs + `.gitignore`
3. data sheets + i18n
4. templates + CSS + JS + `scripts/build.mjs`
5. media generation + responsive + favicon + OG (replaceable `public/`)
6. build + serve + verify + contrast + audit
7. screenshots -> `Docs/screenshots/`
8. README.md + `Docs/*.md` + vendored references
