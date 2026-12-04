# Ship Welder Portfolio

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-22%20LTS-brightgreen)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
![Platform](https://img.shields.io/badge/platform-Vercel%20%7C%20any%20static%20host%20%7C%20low--spec%20VPS-lightgrey)
![Languages](https://img.shields.io/badge/languages-English%20%7C%20Indonesian-informational)
![License](https://img.shields.io/badge/license-MIT-green)

A zero-dependency static personal portfolio for a ship welder. Work samples, certifications, and contact in English and Bahasa Indonesia. Light and dark themes. Mobile and desktop. Fast, SEO and GEO optimized, accessible. No backend, no database, no runtime framework, no external requests, no secrets, no third-party packages, nothing to keep alive when idle. Deploys to Vercel free tier or any static host or any machine. 

## Features

- **Zero Dependencies**: no runtime or build npm packages; Node stdlib only; `npm audit` reports 0 vulnerabilities; pinned stable Node.
- **Static Output**: build emits plain HTML + CSS + tiny JS into `dist/`; deploy anywhere; no server runtime; no cold start; scales to zero; nothing to keep alive; nothing runs when no one visits.
- **Fast**: no framework; no external requests; system fonts; one minified CSS; tiny deferred JS; responsive images; no CLS; Lighthouse target 100; measured baseline 100/100/100/100 + Accessibility/Best-Practices/SEO 100 on every page mobile + desktop; Performance re-measure note in `Docs/PAGESPEED.md` (sandbox `styleLayout`); works on low-spec VPS.
- **SEO + GEO**: semantic HTML; canonical; `hreflang`; `sitemap.xml`; `robots.txt`; OpenGraph; Twitter; JSON-LD (`Person`, `WebSite`, `WebPage`, `BreadcrumbList`, `ProfilePage`, `ContactPage`, `CreativeWork`); `llms.txt` + `llms-full.txt`; answer-first; AI crawlers allowed. No testimonials. See `Docs/SEO-GEO.md`.
- **Accessible**: WCAG 2.2 AA target; measured contrast both themes; keyboard; visible `focus-visible`; skip link; semantic; `aria`; `alt`; `prefers-reduced-motion`; 44px targets; no color-only; `Docs/ACCESSIBILITY.md`.
- **Indonesian + English**: per-locale pages `/en` `/id`; `hreflang` + `x-default`; no untranslated; real language switch; `Docs/I18N.md`.
- **Light + Dark**: `prefers-color-scheme`; persisted; `color-scheme`; `theme-color`; tokens; both modes verified; `Docs/DESIGN-SYSTEM.md`.
- **Mobile + Desktop**: mobile-first responsive; no horizontal overflow at 320px; distinct mobile layout; screenshots; `Docs/screenshots/`.
- **Data-Driven, No Placeholders**: all content + media from `src/data/*.json`; replaceable; fictional **sample** persona; no fabricated claims; no real PII; no lorem; `Docs/CONTENT-MODEL.md`.
- **Replaceable Real Media**: real sample media (original SVG + rasterized OG/favicon); favicon; OG image; stable paths; replace file keep name; `Docs/MEDIA.md`.
- **Minimal Footer**: only website purpose + name + year auto sync; nothing else.
- **Contact**: `mailto`/`tel` + **copy email & phone** (clipboard, `Copied` mark + `aria-live`, keyboard, 44px, mobile + desktop, no tracking).
- **Security Hardened**: static; no secrets; no backend; no external runtime; strict CSP + security headers; no inline scripts; output-escaped; `npm audit` 0; `Docs/SECURITY.md`. (Issues listed in `PLAN.md` + `Docs/SECURITY.md`.)
- **Easy Deploy**: `npm run build`; `vercel.json`; `_headers`; optional zero-dep `npm run serve`; any static host; `Docs/DEPLOYMENT.md`.
- **Design Quality**: applied awesome-design-md + impeccable + taste-skill + vercel web-design-guidelines + anti-slop; no emoji; no em dash; no AI slop; `Docs/DESIGN-SYSTEM.md`.

## Tech Stack

- **Language**: HTML5, CSS3, vanilla JavaScript (ES2022), JSON data sheets.
- **Build**: Node.js >=18 (recommended 22 LTS) single-file zero-dep `scripts/build.mjs`; no template engine.
- **Framework**: none. 
- **Styling**: hand-written CSS custom properties; system fonts; no CSS framework. 
- **Hosting**: static; Vercel / GitHub Pages / Netlify / Cloudflare Pages / any static server / low-spec VPS. 
- **i18n**: per-locale JSON + pages; no runtime library. 
- **No external services**; no database; no analytics; no secrets. 

## Requirements

- **Node.js >= 18** (recommended stable **22 LTS**; tested on 26). `.nvmrc`. 
- No npm packages (`dependencies: {}`, `devDependencies: {}`). No native modules. 
- Any modern browser; no JS required for content; JS only enhances theme + year. 
- To serve output: any static web server; OR `npm run serve` (zero-dep Node); OR no Node (just static files). 
- (Optional screenshot script only: a locally installed Chrome/Chromium; NOT a project dependency.) 

```bash
# install nothing extra; just have Node
node --version   # >=18
```

## Getting Started

```bash
git clone <repository-url>
cd ship-welder-portfolio
# no install needed (zero dependencies); optional:
npm install      # creates lockfile; installs nothing
npm run build    # node scripts/build.mjs -> dist/
npm run serve    # http://localhost:4173
```

Open `http://localhost:4173/`. 

**Sample data**: everything is a fictional sample (`sample: true`, `.example`). Replace `src/data/*.json` with your real information and `public/media/*` + `public/og/*` + `public/favicon.*` with your real media + set `SITE_URL`, then rebuild. No real PII. No fabricated claims. 

## Usage

```bash
npm run build                 # build static site into dist/
npm run serve                 # serve dist/ on :4173 (zero-dep, security headers, gzip, 404)
npm run dev                   # build + serve (http://localhost:4173)
npm run preview               # build + serve
SITE_URL=https://your-domain.example npm run build   # set canonical/OG/sitemap base

# screenshots (requires local Chrome/Chromium; not a project dependency)
npm run screenshot            # writes Docs/screenshots/homepage-{mobile,desktop}.png

# security
npm run audit                 # npm audit --audit-level=high -> 0 vulnerabilities (zero deps)
```

### Routes
`/` -> `/en/`. Locales `/en/...`, `/id/...`. Pages: `/`, `/about/`, `/projects/`, `/projects/<slug>/`, `/credentials/`, `/contact/`, `/404.html`. No `/testimonials`. `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `manifest.webmanifest`, `favicon.ico`, `favicon.svg`, `og/og-default.png`. 

### Edit content
Edit `src/data/*.json` (+ `src/data/i18n/*.json`); replace media in `public/media/*`, `public/og/*`, `public/favicon.*`. Rebuild. No markup editing. See `Docs/CONTENT-MODEL.md`, `Docs/MEDIA.md`. 

## Screenshots

Homepage screenshots of the built site (`/en/`, light theme, real local headless-Chromium capture; dark theme available). Sample content. Mobile first + desktop. 

### Mobile (390x844)

![Homepage mobile](Docs/screenshots/homepage-mobile.png)

### Desktop (1440x900)

![Homepage desktop](Docs/screenshots/homepage-desktop.png)

## Configuration

No secrets. No `.env` required. 

| Variable | Purpose | Default | Where |
|----------|---------|---------|-------|
| `SITE_URL` | canonical / OG / sitemap / llms base URL | `site.url` (`http://localhost:4173`) or `http://localhost:4173`; set `SITE_URL` for production | build env or `src/data/site.json` `url` |
| `PORT` | serve port | `4173` | `npm run serve` env |
| `HOST` | serve host | `0.0.0.0` | `npm run serve` env |
| `CHROME_PATH` | Chrome/Chromium for screenshots | auto-detect | `npm run screenshot` env |
| `SHOT_PAGE` | screenshot route | `/en/` | `npm run screenshot` env |
| `SHOT_OUT` | screenshot output dir | `Docs/screenshots` | `npm run screenshot` env |
| `NO_COLOR` | disable CLI colors | unset | build CLI |
| `NODE_ENV` | not required | | |

**Content data** (edit `src/data/*.json`): site/profile/contact/OG/icons/hero/locales; profile (sample); projects; certifications; skills; i18n `en`/`id`. **Media** (replace files): `public/media/hero`, `public/media/projects`, `public/media/portrait`, `public/media/shared`, `public/og`, `public/favicon.*`, `public/icons`. 

**Security headers**: `vercel.json`, `public/_headers`, `scripts/serve.mjs`. See `Docs/SECURITY.md`. 

## Deployment

**Vercel free tier**: connect GitHub; `vercel.json` builds `node scripts/build.mjs`, outputs `dist`, applies security headers + cache. No env secrets. `SITE_URL` optional. No function. `npm run build`. `npm ci`. 

**Any server / any machine / low-spec VPS**: `npm ci && SITE_URL=... npm run build`, serve `dist/` with nginx/Caddy/`python3 -m http.server`/`npm run serve`/any static host; OR copy `dist/` (Node only needed to build). Nothing to keep alive; no DB; no runtime; no idle cost; doesn't die when no one visits. 

**GitHub deploy**: `.gitignore`. Push source; build in CI or host. No secrets. 

Full: `Docs/DEPLOYMENT.md`. Security: `Docs/SECURITY.md`. 

## Docs
All markdown in `Docs/` (except this README + `PLAN.md`): `PLAN.md` (root), `Docs/DESIGN-SYSTEM.md`, `PRODUCT.md`, `CONTENT-MODEL.md`, `MEDIA.md`, `I18N.md`, `SEO-GEO.md`, `ACCESSIBILITY.md`, `PAGESPEED.md`, `SECURITY.md`, `DEPLOYMENT.md`, `ATTRIBUTION.md`, `Docs/references/`, `Docs/screenshots/`. 

## License

MIT. Sample content is fictional; replace with your real information. Referenced design sources retain their original licenses (see `Docs/ATTRIBUTION.md`, `Docs/references/`). No emoji. No em dash. 

See `PLAN.md` for the full plan incl. security issues, PageSpeed, GEO, idle behavior, packages/audit. 
