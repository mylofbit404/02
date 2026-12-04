import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build, distRead, distHas, walk, DIST, hasEmDash, hasEmoji } from './helpers.mjs';


test('build emits 20 localized pages + artifacts', () => {
  for (const loc of ['en', 'id']) {
    assert.ok(distHas(`${loc}/index.html`), `${loc}/index.html`);
    assert.ok(distHas(`${loc}/about/index.html`));
    assert.ok(distHas(`${loc}/projects/index.html`));
    assert.ok(distHas(`${loc}/projects/hull-plate-butt-weld-renewal/index.html`));
    assert.ok(distHas(`${loc}/credentials/index.html`));
    assert.ok(distHas(`${loc}/contact/index.html`));
  }
  assert.ok(distHas('index.html'));
  assert.ok(distHas('404.html'));
  assert.ok(distHas('sitemap.xml'));
  assert.ok(distHas('robots.txt'));
  assert.ok(distHas('llms.txt'));
  assert.ok(distHas('llms-full.txt'));
  assert.ok(distHas('manifest.webmanifest'));
  assert.ok(distHas('styles/styles.css'));
  assert.ok(distHas('scripts/app.js'));
  assert.ok(distHas('scripts/theme-init.js'));
  assert.ok(distHas('scripts/redirect.js'));
  assert.ok(distHas('favicon.ico'));
  assert.ok(distHas('favicon.svg'));
  assert.ok(distHas('og/og-default.png'));
  assert.ok(distHas('media/hero/hero.jpg'));
  assert.ok(distHas('media/projects/01-hull-weld.jpg'));
});

test('no testimonials page', () => {
  assert.equal(distHas('en/testimonials'), false);
  assert.equal(distHas('id/testimonials'), false);
});

test('no example.com anywhere in dist', () => {
  for (const f of walk(DIST)) {
    const s = (() => { try { return readFileSync(f, 'utf8'); } catch { return ''; } })();
    assert.equal(s.includes('example.com'), false, `example.com in ${f}`);
  }
});

test('no em dash + no emoji in output', () => {
  for (const f of walk(DIST)) {
    if (!/\.(html|css|js|txt|xml|svg|json|webmanifest)$/.test(f)) continue;
    const s = (() => { try { return readFileSync(f, 'utf8'); } catch { return ''; } })();
    assert.equal(hasEmDash(s), false, `em dash in ${f}`);
    assert.equal(hasEmoji(s), false, `emoji in ${f}`);
  }
});

test('root redirect is relative, not example.com', () => {
  const root = distRead('index.html');
  assert.match(root, /http-equiv="refresh" content="0; url=\/en\/"/);
  assert.equal(root.includes('https://example.com'), false);
  const rjs = distRead('scripts/redirect.js');
  assert.match(rjs, /location\.replace\(target\)/);
  assert.equal(rjs.includes('rel="canonical"'), false, 'redirect must not read canonical');
  assert.equal(rjs.includes('querySelector'), false, 'redirect must not read DOM canonical');
  assert.equal(rjs.includes('example.com'), false);
});

test('canonical + hreflang + lang', () => {
  const en = distRead('en/index.html');
  assert.match(en, /<html lang="en"/);
  assert.match(en, /rel="canonical"/);
  assert.match(en, /hreflang="id"/);
  assert.match(en, /hreflang="x-default"/);
  assert.match(distRead('id/index.html'), /<html lang="id"/);
});

test('SEO meta + OpenGraph + JSON-LD', () => {
  const h = distRead('en/index.html');
  assert.match(h, /<title>/);
  assert.match(h, /name="description"/);
  assert.match(h, /property="og:image"/);
  assert.match(h, /name="twitter:card" content="summary_large_image"/);
  assert.match(h, /application\/ld\+json/);
  assert.match(h, /"@type":"Person"/);
  assert.match(h, /"@type":"WebSite"/);
  assert.match(h, /"@type":"BreadcrumbList"/);
});

test('minimal footer: purpose + name + year only', () => {
  const h = distRead('en/index.html');
  const m = h.match(/<footer[\s\S]*?<\/footer>/);
  assert.ok(m, 'footer exists');
  const f = m[0];
  assert.match(f, /footer-purpose/);
  assert.match(f, /Andi Santoso/);
  assert.match(f, /data-year/);
  // no links inside footer
  assert.equal(/<a\s/.test(f), false, 'no links in footer');
});

test('no inline scripts (CSP self)', () => {
  const h = distRead('en/index.html');
  const scripts = h.match(/<script[\s\S]*?<\/script>/g) || [];
  for (const s of scripts) {
    if (s.includes('application/ld+json')) continue;
    assert.match(s, /src=/, `inline script found: ${s.slice(0, 60)}`);
  }
});

test('images have alt + width + height', () => {
  const h = distRead('en/index.html');
  const imgs = h.match(/<img[^>]*>/g) || [];
  for (const img of imgs) {
    assert.match(img, /alt=/, img);
    assert.match(img, /width=/, img);
    assert.match(img, /height=/, img);
  }
});
