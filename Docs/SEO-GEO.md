# SEO-GEO.md

SEO + **GEO** (Generative Engine Optimization for AI answer engines) + accessibility. Honest; no fabricated claims; sample labeled. No testimonials. 

## SEO
- Full static HTML per page per locale; no JS-only content; crawlable. 
- `<title>` `Page | Name`; unique `meta description`; `robots`; `max-image-preview`, `max-snippet`, `max-video-preview`. 
- `canonical`. `hreflang` en/id/x-default. `lang`,`dir`. 
- `sitemap.xml` (+xhtml alternates). `robots.txt` allows `*` + AI bots + `Sitemap`. 
- `noindex` on 404 + redirect. 
- **OpenGraph**: `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` (absolute, 1200x630, +`alt`+`width`+`height`), `og:locale`, `og:locale:alternate`. **Twitter**: `summary_large_image`. 
- **Icons**: `favicon.ico`+`favicon.svg`+`apple-touch-icon`+`manifest`. 
- **JSON-LD `@graph`**: `WebSite`, `Person`, `WebPage`, `BreadcrumbList`, `ImageObject`(ref), `ProfilePage`, `ContactPage`, `CreativeWork`. `inLanguage`, `@id`, `about`, `author`, `knowsAbout`, `knowsLanguage`, `workLocation`, `address`, `hasCredential`(sample, not added if unreal; currently processes in `knowsAbout`), `sameAs`. `</script>`-safe. No `Review`/`AggregateRating` (no testimonials + no fabricated numbers). No invented `Organization`. 
- Semantic HTML; heading order; `alt`; `width/height`; no horizontal scroll; `translate="no"`. No keyword stuffing. Real content. 
- `manifest.webmanifest`. `theme-color`. 
- No external requests => no third-party SEO impact; nothing blocks crawling; nothing loaded JS-only. 

## GEO (Generative Engine Optimization)
Goal: be citable + accurate for AI answer engines. 
- **Crawlable**: static full HTML; `robots.txt` permits search + AI crawlers (`GPTBot`, `ChatGPT-User`, `OAI-SearchBot`, `ClaudeBot`, `Claude-Web`, `anthropic-ai`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `Googlebot`, `Bingbot`, `CCBot`, `Applebot`, `DuckDuckBot`, `Amazonbot`, `Meta-ExternalAgent`, `cohere-ai`, etc.); no paywall; no client-only render; no `noai` restriction. 
- **`llms.txt`** + **`llms-full.txt`**: concise + full factual machine-readable; entity; pages; sample; both languages. 
- **Answer-first**: clear factual structure; self-contained sections; real definitions; no fluff; no invented facts; consistent naming; specific; `aria`. 
- **Entity**: `Person` with `name`, `jobTitle`, `knowsAbout`, `knowsLanguage`, `workLocation`, `address`, `url`, `image`, `email`(sample `.example`); `sameAs`. 
- **Provenance**: sample labeled; no fabricated; `Docs/`. 
- **Structure**: `h1`-`h3`, lists, `dl`, tables; `lang`. 
- **Stable URLs**. `canonical`. `sitemap`. `hreflang`. 
- No `Testimonials`. No fabricated reviews. No fabricated ratings. 
- `published`/`modified` not invented. 
- Source + reproducible. 

## No testimonials
Removed. No fabricated social proof. No "Trusted by". No `Review`. 

## Verify
```bash
npm run build && npm run serve
# inspect dist/sitemap.xml robots.txt llms.txt llms-full.txt + JSON-LD + hreflang + canonical + og
npx lighthouse http://localhost:4173/en/ --only-categories=seo --chrome-path="$CHROME_PATH" --chrome-flags="--headless=new --no-sandbox"
```
SEO score measured 100 locally (`Docs/PAGESPEED.md`). Not a guarantee for your content + deployed domain. 

## SITE_URL
Set `SITE_URL` (or `site.url`) for canonical/OG/sitemap/llms. Default `http://localhost:4173`; set `SITE_URL` for production. Rebuild. 
