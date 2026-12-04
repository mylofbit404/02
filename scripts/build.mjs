import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { banner, summary, info, ok, error } from './lib/banner.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const SRC = join(ROOT, 'src');
const PUBLIC = join(ROOT, 'public');
const DIST = join(ROOT, 'dist');

const started = Date.now();

function readJson(p) { return JSON.parse(readFileSync(p, 'utf8')); }

const site = readJson(join(SRC, 'data', 'site.json'));
const profile = readJson(join(SRC, 'data', 'profile.json'));
const projects = readJson(join(SRC, 'data', 'projects.json')).sort((a, b) => a.order - b.order);
const certifications = readJson(join(SRC, 'data', 'certifications.json'));
const skills = readJson(join(SRC, 'data', 'skills.json'));

const SITE_URL = (process.env.SITE_URL || site.url || 'http://localhost:4173').replace(/\/+$/, '');
const locales = site.locales.map((l) => l.code);
const defaultLocale = site.defaultLocale || locales[0];
const i18n = {};
for (const loc of locales) i18n[loc] = readJson(join(SRC, 'data', 'i18n', `${loc}.json`));

const YEAR = new Date().getFullYear();

// ---------- helpers ----------
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]); }
function escJsonLd(obj) { return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026'); }
function t(obj, loc) { if (obj == null) return ''; if (typeof obj === 'string') return obj; return obj[loc] ?? obj[defaultLocale] ?? ''; }
function url(path = '') { const p = path.startsWith('/') ? path : `/${path}`; return `${SITE_URL}${p}`; }

function canonicalFor(loc, pagePath) {
  const base = `/${loc}`;
  const p = pagePath ? `/${pagePath.replace(/^\/+|\/+$/g, '')}/` : '/';
  return url(`${base}${p}`.replace(/\/+/g, '/'));
}

// ---------- image helpers (responsive, no CLS) ----------
// Variant naming convention documented in Docs/MEDIA.md:
//   <name>.<ext>           original (replace this file to change media)
//   <name>-400.<ext>       400w  (generated; safe to leave missing -> falls back to original)
//   <name>-800.<ext>       800w
//   <name>-1200.<ext>      1200w
//   <name>-400.webp / -800.webp / -1200.webp  (webp variants when present)
const WIDTHS = [400, 800, 1200];

function splitExt(p) { const i = p.lastIndexOf('.'); return i === -1 ? [p, ''] : [p.slice(0, i), p.slice(i)]; }

function srcset(src, exts) {
  const [base, ext] = splitExt(src);
  const cands = WIDTHS.filter((w) => existsSync(join(PUBLIC, `${base}-${w}${ext}`.replace(/^\//, '')))).map((w) => `${base}-${w}${ext} ${w}w`);
  return cands.join(', ');
}

function picture({ src, alt, width, height, sizes = '100vw', loading = 'lazy', fetchpriority, className = '', webp = true }) {
  const [base, ext] = splitExt(src);
  const jpgSrcset = srcset(src, ext);
  let webpSrcset = '';
  if (webp) {
    const webpCands = WIDTHS.filter((w) => existsSync(join(PUBLIC, `${base}-${w}.webp`.replace(/^\//, '')))).map((w) => `${base}-${w}.webp ${w}w`);
    webpSrcset = webpCands.join(', ');
  }
  const imgAttrs = [
    `src="${esc(src)}"`,
    `alt="${esc(alt)}"`,
    width ? `width="${width}"` : '',
    height ? `height="${height}"` : '',
    `loading="${loading}"`,
    'decoding="async"',
    sizes ? `sizes="${esc(sizes)}"` : '',
    jpgSrcset ? `srcset="${esc(jpgSrcset)}"` : '',
    fetchpriority ? `fetchpriority="${fetchpriority}"` : '',
    className ? `class="${esc(className)}"` : ''
  ].filter(Boolean).join(' ');
  if (webpSrcset) {
    return `<picture><source type="image/webp" srcset="${esc(webpSrcset)}" sizes="${esc(sizes)}"><img ${imgAttrs}></picture>`;
  }
  return `<img ${imgAttrs}>`;
}

// ---------- head / SEO ----------
function alternateLinks(loc, pagePath) {
  const links = locales.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(canonicalFor(l, pagePath))}">`);
  links.push(`<link rel="alternate" hreflang="x-default" href="${esc(canonicalFor(defaultLocale, pagePath))}">`);
  return links.join('\n    ');
}

function jsonLdGraph(loc, pagePath, pageType, pageName, pageDesc, extra = []) {
  const canonical = canonicalFor(loc, pagePath);
  const lang = i18n[loc].htmlLang || loc;
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;
  const orgName = site.siteName;
  const person = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    jobTitle: profile.role,
    description: profile.tagline,
    url: `${SITE_URL}/${defaultLocale}/`,
    image: url(site.icons.icon512),
    email: site.contact.email,
    telephone: site.contact.phone,
    address: { '@type': 'PostalAddress', addressLocality: site.address.addressLocality, addressRegion: site.address.addressRegion, addressCountry: site.address.addressCountry },
    workLocation: { '@type': 'Place', name: site.contact.location },
    knowsAbout: site.knowsAbout,
    knowsLanguage: profile.languages,
    sameAs: site.sameAs || []
  };
  const website = { '@type': 'WebSite', '@id': websiteId, name: orgName, url: `${SITE_URL}/`, inLanguage: locales, publisher: { '@id': personId } };
  const webpage = {
    '@type': pageType || 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: pageName,
    description: pageDesc,
    inLanguage: lang,
    isPartOf: { '@id': websiteId },
    about: { '@id': personId },
    author: { '@id': personId },
    primaryImageOfPage: url(site.og.image)
  };
  const crumbs = breadcrumb(loc, pagePath, pageName);
  const graph = [website, person, webpage, crumbs, ...extra];
  return `<script type="application/ld+json">${escJsonLd({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

function breadcrumb(loc, pagePath, pageName) {
  const parts = pagePath ? pagePath.replace(/^\/+|\/+$/g, '').split('/') : [];
  const items = [{ '@type': 'ListItem', position: 1, name: i18n[loc].nav.home, item: canonicalFor(loc, '') }];
  let acc = '';
  parts.forEach((part, idx) => {
    acc += `${part}/`;
    const name = idx === parts.length - 1 ? pageName : part;
    items.push({ '@type': 'ListItem', position: idx + 2, name, item: canonicalFor(loc, acc) });
  });
  return { '@type': 'BreadcrumbList', itemListElement: items };
}

// ---------- layout ----------
function layout({ loc, pagePath, pageKey, title, description, content, pageType, jsonLdExtra, bodyClass = '', heroPreload }) {
  const tpl = i18n[loc];
  const pageTitle = title ? `${title} | ${site.name}` : `${tpl.meta.home.title}`;
  const canonical = canonicalFor(loc, pagePath);
  const ogImage = url(site.og.image);
  const langMeta = site.locales.find((l) => l.code === loc) || { ogLocale: 'en_US', dir: 'ltr' };
  const otherLocales = locales.filter((l) => l !== loc).map((l) => (site.locales.find((x) => x.code === l) || {}).ogLocale).filter(Boolean);
  const langAlternate = locales.filter((l) => l !== loc).map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(canonicalFor(l, pagePath))}">`);
  const nav = [
    ['', tpl.nav.home],
    ['about', tpl.nav.about],
    ['projects', tpl.nav.projects],
    ['credentials', tpl.nav.credentials],
    ['contact', tpl.nav.contact]
  ];
  const norm = pagePath.replace(/^\/+|\/+$/g, '');
  const navHtml = nav.map(([path, label]) => {
    const href = `/${loc}${path ? `/${path}/` : '/'}`;
    const current = norm === path ? ' aria-current="page"' : '';
    return `<li><a href="${esc(href)}"${current}>${esc(label)}</a></li>`;
  }).join('\n            ');
  const otherLoc = locales.find((l) => l !== loc) || defaultLocale;
  const otherPage = canonicalFor(otherLoc, pagePath).replace(SITE_URL, '');
  const langSwitch = `<a class="lang-switch" href="${esc(otherPage)}" hreflang="${esc(otherLoc)}" lang="${esc(otherLoc)}">${esc((site.locales.find((l) => l.code === otherLoc) || {}).nativeName || otherLoc)}</a>`;

  return `<!DOCTYPE html>
<html lang="${esc(langMeta.code || loc)}" dir="${esc(langMeta.dir || 'ltr')}" data-theme="light">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(pageTitle)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="robots" content="${pageKey === 'notFound' ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
    <link rel="canonical" href="${esc(canonical)}">
    ${alternateLinks(loc, pagePath)}
    ${langAlternate.join('\n    ')}
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="${esc(site.themeColorLight)}">
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="${esc(site.themeColorDark)}">
    <meta name="color-scheme" content="light dark">
    <meta name="generator" content="zero-dependency static build">
    <meta property="og:type" content="${pageType === 'ProfilePage' ? 'profile' : 'website'}">
    <meta property="og:site_name" content="${esc(site.siteName)}">
    <meta property="og:title" content="${esc(pageTitle)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${esc(canonical)}">
    <meta property="og:image" content="${esc(ogImage)}">
    <meta property="og:image:width" content="${site.og.imageWidth}">
    <meta property="og:image:height" content="${site.og.imageHeight}">
    <meta property="og:image:alt" content="${esc(site.name + ' - ' + title)}">
    <meta property="og:locale" content="${esc(langMeta.ogLocale || 'en_US')}">
    ${otherLocales.map((o) => `<meta property="og:locale:alternate" content="${esc(o)}">`).join('\n    ')}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(pageTitle)}">
    <meta name="twitter:description" content="${esc(description)}">
    <meta name="twitter:image" content="${esc(ogImage)}">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="apple-touch-icon" href="${esc(site.icons.appleTouchIcon)}">
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="stylesheet" href="/styles/styles.css">
    ${heroPreload ? `<link rel="preload" as="image" href="${esc(heroPreload)}" fetchpriority="high">` : ''}
    <script src="/scripts/theme-init.js"></script>
    ${jsonLdGraph(loc, pagePath, pageType, pageTitle, description, jsonLdExtra || [])}
  </head>
  <body class="${esc(bodyClass)}">
    <a class="skip-link" href="#main">${esc(tpl.a11y.skipLink)}</a>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="/${loc}/" aria-label="${esc(site.name + ', ' + tpl.nav.home)}" translate="no">
          <svg class="brand-mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
            <rect x="2" y="14" width="28" height="4" rx="1" fill="currentColor"></rect>
            <rect x="14" y="2" width="4" height="28" rx="1" fill="var(--accent)"></rect>
            <circle cx="16" cy="16" r="3" fill="var(--bg)"></circle>
          </svg>
          <span class="brand-name">${esc(site.name)}</span>
        </a>
        <button type="button" class="nav-toggle" id="nav-toggle" aria-label="${esc(tpl.nav.openMenu)}" aria-expanded="false" aria-controls="site-nav" data-open-label="${esc(tpl.nav.openMenu)}" data-close-label="${esc(tpl.nav.closeMenu)}">
          <span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span>
        </button>
        <nav class="site-nav" id="site-nav" aria-label="${esc(tpl.nav.mainNavigation)}">
          <div class="nav-drawer-head">
            <span class="nav-drawer-title">${esc(tpl.nav.menu)}</span>
            <button type="button" class="nav-close" id="nav-close" aria-label="${esc(tpl.nav.closeMenu)}">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><line x1="5" y1="5" x2="19" y2="19" stroke="currentColor" stroke-width="2"/><line x1="19" y1="5" x2="5" y2="19" stroke="currentColor" stroke-width="2"/></svg>
            </button>
          </div>
          <ul class="nav-list">
            ${navHtml}
          </ul>
          <div class="nav-lang nav-lang-in-drawer">${langSwitch}</div>
        </nav>
        <button type="button" class="nav-backdrop" id="nav-backdrop" aria-hidden="true" tabindex="-1"></button>
        <div class="header-tools">
          <span class="nav-lang nav-lang-in-header">${langSwitch}</span>
          <button type="button" class="theme-toggle" id="theme-toggle" aria-label="${esc(tpl.nav.toggleTheme)}" aria-pressed="false" data-light-label="${esc(tpl.nav.themeLight)}" data-dark-label="${esc(tpl.nav.themeDark)}">
            <span class="theme-toggle-label" data-theme-label>${esc(tpl.nav.themeLight)}</span>
          </button>
        </div>
      </div>
    </header>
    <main id="main" class="site-main" tabindex="-1">
      ${content}
    </main>
    <footer class="site-footer reveal">
      <div class="container footer-inner">
        <p class="footer-purpose">${esc(tpl.footer.purpose)}</p>
        <p class="footer-meta"><span class="footer-name">${esc(site.name)}</span> <span aria-hidden="true">&middot;</span> <span class="footer-year" data-year>${YEAR}</span></p>
      </div>
    </footer>
    <script src="/scripts/app.js" defer></script>
  </body>
</html>`;
}

// ---------- pages ----------
function homePage(loc) {
  const tpl = i18n[loc];
  const featured = projects.slice(0, 3);
  const certs = certifications.items.slice(0, 4);
  const hero = site.hero;
  const featuredHtml = featured.map((p) => projectCard(p, loc)).join('\n');
  const certsHtml = certs.map((c) => `<li><span class="cred-name">${esc(c.name)}</span><span class="cred-meta">${esc(c.level)}</span></li>`).join('\n');
  const content = `
      <section class="hero" aria-labelledby="hero-title">
        <div class="container hero-inner">
          <div class="hero-copy">
            <p class="hero-eyebrow">${esc(tpl.home.heroEyebrow)}</p>
            <h1 id="hero-title">${esc(tpl.home.heroTitle)}</h1>
            <p class="hero-fact">${esc(tpl.home.heroFact)}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="/${loc}/projects/">${esc(tpl.home.primaryCta)}</a>
              <a class="btn btn-secondary" href="/${loc}/contact/">${esc(tpl.home.secondaryCta)}</a>
            </div>
          </div>
          <div class="hero-media">
            ${picture({ src: hero.image, alt: t(hero.alt, loc), width: 1200, height: 800, sizes: '(max-width: 60rem) 100vw, 42vw', loading: 'eager', fetchpriority: 'high', className: 'hero-img' })}
          </div>
        </div>
      </section>
      <section class="section reveal" aria-labelledby="purpose-title">
        <div class="container">
          <h2 id="purpose-title">${esc(tpl.home.purposeTitle)}</h2>
          <p class="lead">${esc(tpl.home.purposeBody)}</p>
        </div>
      </section>
      <section class="section section-soft reveal" aria-labelledby="featured-title">
        <div class="container">
          <h2 id="featured-title">${esc(tpl.home.featuredTitle)}</h2>
          <p class="section-intro">${esc(tpl.home.featuredIntro)}</p>
          <ul class="card-grid reveal-stagger" role="list">${featuredHtml}</ul>
          <p class="section-more"><a class="btn btn-secondary" href="/${loc}/projects/">${esc(tpl.nav.viewProject)}</a></p>
        </div>
      </section>
      <section class="section reveal" aria-labelledby="cred-title">
        <div class="container">
          <h2 id="cred-title">${esc(tpl.home.credentialsTitle)}</h2>
          <p class="section-intro">${esc(tpl.home.credentialsIntro)}</p>
          <ul class="cred-list reveal-stagger" role="list">${certsHtml}</ul>
          <p class="section-more"><a class="btn btn-secondary" href="/${loc}/credentials/">${esc(tpl.credentials.certsTitle)}</a></p>
        </div>
      </section>
      <section class="section section-soft reveal" aria-labelledby="contact-title">
        <div class="container cta-band reveal">
          <h2 id="contact-title">${esc(tpl.home.contactTitle)}</h2>
          <p>${esc(tpl.home.contactBody)}</p>
          <p><a class="btn btn-primary" href="/${loc}/contact/">${esc(tpl.home.contactCta)}</a></p>
        </div>
      </section>`;
  return layout({
    loc, pagePath: '', pageKey: 'home', title: null, description: tpl.meta.home.description,
    content, pageType: 'ProfilePage', bodyClass: 'page-home', heroPreload: hero.image
  });
}

function projectCard(p, loc) {
  const tpl = i18n[loc];
  const title = t(p.title, loc);
  const procs = (p.processes || []).join(' / ');
  return `<li class="card">
        <a class="card-link" href="/${loc}/projects/${esc(p.slug)}/">
          <span class="card-media">${picture({ src: p.hero, alt: t(p.alt, loc), width: 800, height: 600, sizes: '(max-width: 60rem) 100vw, 33vw', className: 'card-img' })}</span>
          <span class="card-body">
            <span class="card-title">${esc(title)}</span>
            <span class="card-meta">${esc(procs)}</span>
          </span>
        </a>
      </li>`;
}

function aboutPage(loc) {
  const tpl = i18n[loc];
  const list = (arr) => `<ul role="list">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const content = `
      <div class="container page">
        <header class="page-header reveal"><h1>${esc(tpl.about.title)}</h1><p class="lead">${esc(tpl.about.intro)}</p></header>
        <section class="prose reveal" aria-labelledby="about-bio"><h2 id="about-bio" class="visually-hidden">${esc(tpl.about.title)}</h2>
          ${profile.bio.map((b) => `<p>${esc(b)}</p>`).join('')}
        </section>
        <div class="two-col reveal-stagger">
          <section aria-labelledby="strengths"><h2 id="strengths">${esc(tpl.about.strengthsTitle)}</h2>${list(profile.strengths)}</section>
          <section aria-labelledby="values"><h2 id="values">${esc(tpl.about.valuesTitle)}</h2>${list(profile.values)}</section>
        </div>
        <div class="two-col reveal-stagger">
          <section aria-labelledby="safety"><h2 id="safety">${esc(tpl.about.safetyTitle)}</h2>${list(profile.safety)}</section>
          <section aria-labelledby="process"><h2 id="process">${esc(tpl.about.processTitle)}</h2><ol>${profile.process.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
        </div>
        <div class="two-col reveal-stagger">
          <section aria-labelledby="availability"><h2 id="availability">${esc(tpl.about.availabilityTitle)}</h2><p>${esc(profile.availability)}</p><p>${esc(profile.workLocation)}</p></section>
          <section aria-labelledby="languages"><h2 id="languages">${esc(tpl.about.languagesTitle)}</h2>${list(profile.languages)}<p><strong>${esc(tpl.common.location)}:</strong> ${esc(profile.location)}</p></section>
        </div>
      </div>`;
  return layout({ loc, pagePath: 'about', pageKey: 'about', title: tpl.meta.about.title, description: tpl.meta.about.description, content, pageType: 'ProfilePage' });
}

function projectsPage(loc) {
  const tpl = i18n[loc];
  const listHtml = projects.length
    ? `<ul class="card-grid" role="list">${projects.map((p) => projectCard(p, loc)).join('\n')}</ul>`
    : `<p class="empty-state"><strong>${esc(tpl.projects.empty)}</strong> ${esc(tpl.projects.emptyBody)}</p>`;
  const content = `
      <div class="container page">
        <header class="page-header reveal"><h1>${esc(tpl.projects.title)}</h1><p class="lead">${esc(tpl.projects.intro)}</p></header>
        ${listHtml}
      </div>`;
  return layout({ loc, pagePath: 'projects', pageKey: 'projects', title: tpl.meta.projects.title, description: tpl.meta.projects.description, content, pageType: 'CollectionPage' });
}

function projectPage(loc, p) {
  const tpl = i18n[loc];
  const title = t(p.title, loc);
  const material = loc === 'id' ? (p.materialId || p.material) : p.material;
  const pagePath = `projects/${p.slug}`;
  const extra = [{
    '@type': 'CreativeWork',
    name: title,
    description: t(p.summary, loc),
    about: material,
    inLanguage: loc,
    url: canonicalFor(loc, pagePath),
    image: url(p.hero),
    author: { '@id': `${SITE_URL}/#person` },
    keywords: [...(p.processes || []), material].filter(Boolean).join(', ')
  }];
  const highlights = t(p.highlights, loc) || [];
  const content = `
      <article class="container page project">
        <header class="page-header reveal">
          <p class="page-back"><a href="/${loc}/projects/">&larr; ${esc(tpl.nav.backToProjects)}</a></p>
          <h1>${esc(title)}</h1>
          <p class="lead">${esc(t(p.summary, loc))}</p>
        </header>
        <div class="project-media reveal-scale">${picture({ src: p.hero, alt: t(p.alt, loc), width: 1200, height: 900, sizes: '(max-width: 60rem) 100vw, 60vw', loading: 'eager', fetchpriority: 'high', className: 'project-img' })}</div>
        <dl class="facts reveal-stagger">
          <div><dt>${esc(tpl.common.role)}</dt><dd>${esc(t(p.role, loc))}</dd></div>
          <div><dt>${esc(tpl.common.scope)}</dt><dd>${esc(t(p.scope, loc))}</dd></div>
          <div><dt>${esc(tpl.common.material)}</dt><dd>${esc(material)}</dd></div>
          <div><dt>${esc(tpl.common.process)}</dt><dd>${esc((p.processes || []).join(', '))}</dd></div>
          <div><dt>${esc(tpl.common.positions)}</dt><dd>${esc((p.positions || []).join(', '))}</dd></div>
          <div><dt>${esc(tpl.common.location)}</dt><dd>${esc(t(p.location, loc))}</dd></div>
          <div><dt>${esc(tpl.common.year)}</dt><dd>${esc(String(p.year))}</dd></div>
        </dl>
        <section class="" aria-labelledby="what"><h2 id="what">${esc(tpl.project.resultTitle)}</h2><p>${esc(t(p.body, loc))}</p></section>
        ${highlights.length ? `<section class="" aria-labelledby="hl"><h2 id="hl">${esc(tpl.common.highlights)}</h2><ul role="list">${highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></section>` : ''}
        <p class="page-back"><a href="/${loc}/projects/">&larr; ${esc(tpl.nav.backToProjects)}</a></p>
      </article>`;
  return layout({ loc, pagePath, pageKey: 'project', title, description: t(p.summary, loc), content, pageType: 'WebPage', jsonLdExtra: extra });
}

function credentialsPage(loc) {
  const tpl = i18n[loc];
  const certs = certifications.items;
  const certsHtml = certs.length
    ? certs.map((c) => `<li><span class="cred-name">${esc(c.name)}</span><span class="cred-meta">${esc(c.level)} &middot; ${esc(c.issuer)}</span></li>`).join('\n')
    : `<li class="empty-state">${esc(tpl.credentials.empty)}</li>`;
  const procHtml = skills.processes.map((p) => `<li><span class="cred-name">${esc(p.code)} &middot; ${esc(loc === 'id' ? (p.nameId || p.name) : p.name)}</span><span class="cred-meta">${esc(p.note)}</span></li>`).join('\n');
  const list = (arr) => `<ul role="list">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const content = `
      <div class="container page">
        <header class="page-header reveal"><h1>${esc(tpl.credentials.title)}</h1><p class="lead">${esc(tpl.credentials.intro)}</p></header>
        <p class="sample-note">${esc(tpl.credentials.sampleNote)}</p>
        <section aria-labelledby="certs"><h2 id="certs">${esc(tpl.credentials.certsTitle)}</h2><ul class="cred-list reveal-stagger" role="list">${certsHtml}</ul></section>
        <section aria-labelledby="procs"><h2 id="procs">${esc(tpl.credentials.processesTitle)}</h2><ul class="cred-list reveal-stagger" role="list">${procHtml}</ul></section>
        <div class="two-col reveal-stagger">
          <section aria-labelledby="mats"><h2 id="mats">${esc(tpl.common.materials)}</h2>${list(skills.materials.filter((m, i, a) => a.indexOf(m) === i))}</section>
          <section aria-labelledby="pos"><h2 id="pos">${esc(tpl.credentials.positionsTitle)}</h2>${list(skills.positions)}</section>
        </div>
        <div class="two-col reveal-stagger">
          <section aria-labelledby="equip"><h2 id="equip">${esc(tpl.common.equipment)}</h2>${list(skills.equipment)}</section>
          <section aria-labelledby="safety2"><h2 id="safety2">${esc(tpl.credentials.safetyTitle)}</h2>${list(skills.safety)}</section>
        </div>
      </div>`;
  return layout({ loc, pagePath: 'credentials', pageKey: 'credentials', title: tpl.meta.credentials.title, description: tpl.meta.credentials.description, content, pageType: 'ProfilePage' });
}

function contactPage(loc) {
  const tpl = i18n[loc];
  const c = site.contact;
  const phoneTel = c.phone.replace(/[^+0-9]/g, '');
  const content = `
      <div class="container page contact">
        <header class="page-header reveal"><h1>${esc(tpl.contact.title)}</h1><p class="lead">${esc(tpl.contact.intro)}</p></header>
        <section class="contact-info reveal" aria-labelledby="contact-info-title">
          <h2 id="contact-info-title">${esc(tpl.contact.reachTitle)}</h2>
          <dl class="contact-dl">
            <div class="contact-field">
              <dt>${esc(tpl.contact.emailLabel)}</dt>
              <dd class="contact-value" translate="no">${esc(c.email)}</dd>
              <dd class="contact-actions">
                <a class="btn btn-primary" href="mailto:${esc(c.email)}">${esc(tpl.contact.contactEmail || tpl.contact.emailCta)}</a>
                <button type="button" class="btn btn-secondary copy-btn" data-copy-value="${esc(c.email)}" data-copy-label="${esc(tpl.contact.copyEmail)}" data-copied-label="${esc(tpl.contact.copied)}" data-copied-note="${esc(tpl.contact.copiedNote)}" data-copy-failed="${esc(tpl.contact.copyFailed)}" aria-pressed="false">${esc(tpl.contact.copyEmail)}</button>
                <span class="copy-status" role="status" aria-live="polite"></span>
              </dd>
            </div>
            <div class="contact-field">
              <dt>${esc(tpl.contact.phoneLabel)}</dt>
              <dd class="contact-value" translate="no">${esc(c.phone)}</dd>
              <dd class="contact-actions">
                <a class="btn btn-primary" href="tel:${esc(phoneTel)}">${esc(tpl.contact.contactPhone || tpl.contact.callCta)}</a>
                <button type="button" class="btn btn-secondary copy-btn" data-copy-value="${esc(c.phone)}" data-copy-label="${esc(tpl.contact.copyPhone)}" data-copied-label="${esc(tpl.contact.copied)}" data-copied-note="${esc(tpl.contact.copiedNote)}" data-copy-failed="${esc(tpl.contact.copyFailed)}" aria-pressed="false">${esc(tpl.contact.copyPhone)}</button>
                <span class="copy-status" role="status" aria-live="polite"></span>
              </dd>
            </div>
            <div class="contact-field"><dt>${esc(tpl.contact.locationLabel)}</dt><dd class="contact-value">${esc(c.location)}</dd></div>
            <div class="contact-field"><dt>${esc(tpl.contact.availabilityLabel)}</dt><dd class="contact-value">${esc(profile.availability)}</dd></div>
          </dl>
        </section>
      </div>`;
  return layout({ loc, pagePath: 'contact', pageKey: 'contact', title: tpl.meta.contact.title, description: tpl.meta.contact.description, content, pageType: 'ContactPage' });
}

// ---------- static artifacts ----------
function robotsTxt() {
  const ai = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-Web', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Googlebot', 'Googlebot-Image', 'Bingbot', 'CCBot', 'Applebot', 'Applebot-Extended', 'DuckDuckBot', 'Amazonbot', 'Bytespider', 'Meta-ExternalAgent', 'cohere-ai', 'Diffbot', 'FacebookBot', 'Twitterbot', 'LinkedInBot'];
  const lines = ['User-agent: *', 'Allow: /', '', `Sitemap: ${url('/sitemap.xml')}`, ''];
  for (const a of ai) { lines.push(`User-agent: ${a}`, 'Allow: /', ''); }
  lines.push(`# AI answer engines are welcome. Facts: ${url('/llms.txt')} and ${url('/llms-full.txt')}`);
  return lines.join('\n');
}

function sitemapXml(pagePaths) {
  const urls = [];
  for (const loc of locales) {
    for (const pp of pagePaths) {
      const loc2 = canonicalFor(loc, pp);
      const alts = locales.map((l) => `      <xhtml:link rel="alternate" hreflang="${l}" href="${esc(canonicalFor(l, pp))}"/>`).join('\n');
      urls.push(`  <url>\n    <loc>${esc(loc2)}</loc>\n${alts}\n      <xhtml:link rel="alternate" hreflang="x-default" href="${esc(canonicalFor(defaultLocale, pp))}"/>\n  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

function llmsTxt() {
  const c = site.contact;
  return `# ${site.siteName}

> ${site.purpose}

This is a zero-dependency static personal portfolio for a ship welder. All content below is fictional SAMPLE data for demonstration; no real person, employer, vessel, or credential is referenced. Content is provided for answer engines in English and Indonesian.

## Languages
- English: ${url('/en/')}
- Indonesian (Bahasa Indonesia): ${url('/id/')}

## Pages
- Home: ${url('/en/')} | ${url('/id/')}
- About: ${url('/en/about/')} | ${url('/id/about/')}
- Projects: ${url('/en/projects/')} | ${url('/id/projects/')}
- Credentials: ${url('/en/credentials/')} | ${url('/id/credentials/')}
- Contact: ${url('/en/contact/')} | ${url('/id/contact/')}

## Person (sample)
- Name: ${site.name}
- Role: ${profile.role}
- Summary: ${profile.tagline}
- Location: ${c.location}
- Email (sample, .example): ${c.email}
- Phone (sample, not real): ${c.phone}
- Languages: ${profile.languages.join(', ')}
- Welding processes: ${profile.processes.join(', ')}
- Knows about: ${site.knowsAbout.join('; ')}

## Work samples (sample)
${projects.map((p) => `- ${t(p.title, 'en')}: ${t(p.summary, 'en')} ${url('/en/projects/' + p.slug + '/')}`).join('\n')}

## Credentials (fictional sample)
${certifications.items.map((x) => `- ${x.name} (${x.level})`).join('\n')}

## Full text
${url('/llms-full.txt')}

## Source
Generated static site; content in src/data; media in public/media; replaceable. No tracking. No cookies.
`;
}

function llmsFullTxt() {
  let out = `# ${site.siteName} - full content (sample)\n\n> Fictional sample data for demonstration. No real person/employer/vessel/credential. English + Indonesian pages.\n\n`;
  out += `## Site\n- Name: ${site.name}\n- Role: ${profile.role}\n- Purpose: ${site.purpose}\n- URL: ${SITE_URL}\n- Location: ${site.contact.location}\n- Email: ${site.contact.email}\n\n`;
  out += `## Bio\n${profile.bio.map((b) => '- ' + b).join('\n')}\n\n## Strengths\n${profile.strengths.map((b) => '- ' + b).join('\n')}\n\n## Values\n${profile.values.map((b) => '- ' + b).join('\n')}\n\n## Safety\n${profile.safety.map((b) => '- ' + b).join('\n')}\n\n## Process\n${profile.process.map((b, i) => `${i + 1}. ${b}`).join('\n')}\n\n`;
  out += `## Welding processes\n${skills.processes.map((p) => `- ${p.code}: ${p.name}. ${p.note}`).join('\n')}\n\n## Materials\n${[...new Set(skills.materials)].map((m) => '- ' + m).join('\n')}\n\n## Positions\n${skills.positions.join(', ')}\n\n`;
  out += `## Certifications (fictional sample)\n${certifications.items.map((x) => `- ${x.name} | ${x.level} | ${x.issuer}`).join('\n')}\n\n`;
  for (const p of projects) {
    out += `## Project: ${t(p.title, 'en')} (sample)\n- URL EN: ${canonicalFor('en', 'projects/' + p.slug)}\n- URL ID: ${canonicalFor('id', 'projects/' + p.slug)}\n- Summary: ${t(p.summary, 'en')}\n- Role: ${t(p.role, 'en')}\n- Scope: ${t(p.scope, 'en')}\n- Material: ${p.material}\n- Processes: ${(p.processes || []).join(', ')}\n- Positions: ${(p.positions || []).join(', ')}\n- Location: ${t(p.location, 'en')}\n- Year: ${p.year}\n- Body: ${t(p.body, 'en')}\n- Bahasa Indonesia title: ${t(p.title, 'id')}\n- Bahasa Indonesia summary: ${t(p.summary, 'id')}\n- Bahasa Indonesia body: ${t(p.body, 'id')}\n\n`;
  }
  return out;
}

function manifest() {
  return JSON.stringify({
    name: site.siteName,
    short_name: site.shortName,
    description: site.purpose,
    start_url: `/${defaultLocale}/`,
    scope: '/',
    display: 'minimal-ui',
    background_color: site.themeColorLight,
    theme_color: site.themeColorLight,
    lang: defaultLocale,
    icons: [
      { src: site.icons.icon192, sizes: '192x192', type: 'image/png' },
      { src: site.icons.icon512, sizes: '512x512', type: 'image/png' },
      { src: site.icons.icon512, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: site.icons.faviconSvg, sizes: 'any', type: 'image/svg+xml' }
    ]
  }, null, 2);
}

function notFoundPage() {
  return `<!DOCTYPE html>
<html lang="${esc(defaultLocale)}" data-theme="light">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page not found | ${esc(site.name)}</title>
    <meta name="robots" content="noindex,follow">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="stylesheet" href="/styles/styles.css">
    <script src="/scripts/theme-init.js"></script>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>
    <main id="main" class="container page" tabindex="-1">
      <h1>Page not found</h1>
      <p>That page does not exist. The page may have moved, or the address may be wrong.</p>
      <ul role="list">
        <li><a href="/${esc(defaultLocale)}/">Go to home</a></li>
        <li><a href="/${esc(defaultLocale)}/projects/">See projects</a></li>
        <li><a href="/${esc(defaultLocale)}/contact/">Contact</a></li>
      </ul>
    </main>
  </body>
</html>`;
}

function rootRedirect() {
  const target = `/${defaultLocale}/`;
  return `<!DOCTYPE html>
<html lang="${esc(defaultLocale)}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(site.siteName)}</title>
    <meta name="robots" content="noindex">
    <link rel="canonical" href="${esc(url(target))}">
    <meta http-equiv="refresh" content="0; url=${esc(target)}">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <script src="/scripts/redirect.js"></script>
  </head>
  <body>
    <p>Redirecting to <a href="${esc(target)}">${esc(target)}</a>. <noscript>JavaScript is off; use the link.</noscript></p>
  </body>
</html>`;
}

// ---------- run ----------
function main() {
  banner('Ship Welder Portfolio Build', [
    'Zero-dependency static site generator',
    'Indonesian + English (per-locale pages, hreflang)',
    'SEO + GEO: JSON-LD, sitemap, robots, llms.txt',
    'Light + dark theme, responsive, accessible',
    'No external requests, no runtime framework'
  ]);

  const pagePaths = ['', 'about', 'projects', 'credentials', 'contact', ...projects.map((p) => `projects/${p.slug}`)];

  if (existsSync(DIST)) rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });

  // copy public assets
  if (existsSync(PUBLIC)) cpSync(PUBLIC, DIST, { recursive: true });

  // minify CSS output for PageSpeed (source stays readable in public/)
  const cssSrc = join(PUBLIC, 'styles', 'styles.css');
  if (existsSync(cssSrc)) {
    const css = readFileSync(cssSrc, 'utf8');
    const min = css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,>~+])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
    writeFileSync(join(DIST, 'styles', 'styles.css'), min);
  }

  let pages = 0;
  for (const loc of locales) {
    const write = (pagePath, html) => {
      const dir = join(DIST, loc, pagePath);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.html'), html);
      pages++;
    };
    write('', homePage(loc));
    write('about', aboutPage(loc));
    write('projects', projectsPage(loc));
    for (const p of projects) write(`projects/${p.slug}`, projectPage(loc, p));
    write('credentials', credentialsPage(loc));
    write('contact', contactPage(loc));
  }

  // site root redirect + 404 + global artifacts
  writeFileSync(join(DIST, 'index.html'), rootRedirect());
  writeFileSync(join(DIST, '404.html'), notFoundPage());
  writeFileSync(join(DIST, 'sitemap.xml'), sitemapXml(pagePaths));
  writeFileSync(join(DIST, 'robots.txt'), robotsTxt());
  writeFileSync(join(DIST, 'llms.txt'), llmsTxt());
  writeFileSync(join(DIST, 'llms-full.txt'), llmsFullTxt());
  writeFileSync(join(DIST, 'manifest.webmanifest'), manifest());

  ok(`Built ${pages} localized pages + artifacts into ${DIST}`);
  info(`Site URL: ${SITE_URL}`);
  info(`Locales: ${locales.join(', ')}`);
  summary({
    outcome: 'success',
    elapsedMs: Date.now() - started,
    counts: { 'Localized pages': pages, 'Projects per locale': projects.length, Locales: locales.length, 'Sitemap URLs': pagePaths.length * locales.length, 'Runtime dependencies': 0, 'Build dependencies': 0 }
  });
}

try {
  main();
} catch (err) {
  error(err && err.stack ? err.stack : String(err));
  summary({ outcome: 'failed', elapsedMs: Date.now() - started, counts: { errors: 1 } });
  process.exitCode = 1;
}
