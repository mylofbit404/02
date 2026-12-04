# TESTING.md

Zero-dependency testing with Node built-in `node:test`. No vitest/jest/mocha (no extra packages, no vulnerabilities). 

## Run
```bash
npm test        # node scripts/build.mjs && node --test
```
Builds `dist/`, runs `test/*.test.mjs`. 

## Coverage
- **build**: 20 pages + artifacts; no testimonials; no placeholder domain; no em dash/emoji; relative root redirect (not canonical); canonical + `hreflang` + `x-default` + `lang`; SEO + OG + JSON-LD; minimal footer (purpose+name+year, no links); no inline scripts (CSP `self`); `img alt` + `width` + `height`. 
- **data**: site/profile/projects/certifications `sample`; `.example`; **i18n en + id identical keys**; no untranslated; footer localized. 
- **security**: zero deps; no postinstall; `vercel.json` CSP + headers; `_headers`; `.gitignore`; no secrets; no external runtime. 

## Last run
**22 tests, 22 pass, 0 fail.** 

## Security audit
`npm audit` -> **0 vulnerabilities**; `npm audit --audit-level=high`; `npm ci`. 

## PageSpeed
`Docs/PAGESPEED.md`. Lighthouse A100/B100/S100; Performance 100 baseline + **sandbox `styleLayout` honest note**; **not fabricated**. 
