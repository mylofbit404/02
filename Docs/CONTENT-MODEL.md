# CONTENT-MODEL.md

Data sheets. No hardcoded content in markup. No placeholder. Sample people data (fictional, labeled `sample`). Media replaceable. 

## Location
`src/data/site.json`, `profile.json`, `projects.json`, `certifications.json`, `skills.json`, `i18n/en.json`, `i18n/id.json`. Output generated; edit data not HTML. 

## site.json
`name`, `siteName`, `shortName`, `role`, `purpose`, `url`, `sample`, `sampleNote`, `defaultLocale`, `locales[]`, `themeColor*`, `contact`, `address`, `knowsAbout[]`, `sameAs[]`, `og`, `icons`, `hero`, `footerYearStart`. `url` or `SITE_URL` env at build. 

## profile.json (fictional sample)
`name`, `role`, `tagline`, `bio[]`, `location`, `workLocation`, `availability`, `languages[]`, `processes[]`, `strengths[]`, `values[]`, `safety[]`, `process[]`, `sample`. No `portrait` (no person photo; no AI avatar). No fabricated numbers; no real PII. 

## projects.json[]
`slug`, `order`, `title{en,id}`, `summary`, `role`, `scope`, `material`, `materialId`, `processes[]`, `positions[]`, `location{en,id}`, `year`, `hero`, `alt{en,id}`, `body{en,id}`, `highlights{en,id}[]`, `sample`. `year` is sample (labeled). 

## certifications.json
`items[]` `name`, `short`, `level`, `issuer`, `sample`. Fictional; `issuer: "Sample issuer (not real)"`. Not real certs. No 'Testimonials'. 

## skills.json
`processes[]`, `materials[]`, `positions[]`, `equipment[]`, `safety[]`, `sample`. 

## i18n/en.json + id.json
Every UI string localized; same keys; no untranslated; `meta` per page per locale; `nav`, `common`, `home`, `about`, `projects`, `project`, `credentials`, `contact`, `notFound`, `footer`, `a11y`. `footer.purpose` localized; name + year not translated. 

## Localized fields
`{ "en": "...", "id": "..." }`. `t(obj, loc)` falls back to `defaultLocale`. `materialId` for Indonesian material. 

## Contact page
Localized keys (`contact.*`, en + id): `title`,`intro`,`emailLabel`,`phoneLabel`,`locationLabel`,`availabilityLabel`,`emailCta`,`callCta`,`reachTitle`,`copyTitle`,`copyEmail`,`copyPhone`,`copied`,`copy`,`contactEmail`,`contactPhone` `mailto`/`tel`. **Copy email + copy phone** (`navigator.clipboard` + fallback; `Copied` + `aria-live`; `aria-pressed`; keyboard; 44px; mobile + desktop). No backend; no PII; `.example`. Contact details shown once; copy separate section (not duplicated).

## Footer contract
Only `footer.purpose` + `site.name` + `data-year`. 

## Sample honesty
`sample:true`; `.example`; no real PII; no fabricated reviews/numbers; no real vessel/employer; no AI avatar. Replace + recheck. See `Docs/PRODUCT.md`, `Docs/MEDIA.md`. 

## Add/edit
Edit JSON; `npm run build`. Add project: append to `projects.json` (replace `hero` file in `public/media/projects/`). Add locale: `src/data/i18n/<loc>.json` + `site.locales[]`. 
