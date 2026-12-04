import { test } from 'node:test';
import assert from 'node:assert/strict';
import { json } from './helpers.mjs';

test('site.json valid + no example.com site url', () => {
  const s = json('src/data/site.json');
  assert.equal(s.url.includes('example.com'), false);
  assert.ok(s.name && s.purpose);
  assert.equal(s.sample, true);
  assert.equal(s.defaultLocale, 'en');
  assert.deepEqual(s.locales.map((l) => l.code).sort(), ['en', 'id']);
  assert.ok(s.contact.email.endsWith('.example'));
});

test('profile.json fictional sample', () => {
  const p = json('src/data/profile.json');
  assert.equal(p.sample, true);
  assert.ok(p.name && p.role && p.bio.length);
  assert.ok(Array.isArray(p.processes) && p.processes.length);
});

test('projects.json complete sample + no testimonials', () => {
  const projects = json('src/data/projects.json');
  assert.ok(projects.length >= 1);
  for (const p of projects) {
    assert.ok(p.slug && p.title.en && p.title.id, JSON.stringify(p.slug));
    assert.ok(p.summary.en && p.summary.id);
    assert.ok(p.hero && p.hero.startsWith('/media/'));
    assert.ok(p.alt.en && p.alt.id);
    assert.equal(p.sample, true);
  }
});

test('certifications fictional sample', () => {
  const c = json('src/data/certifications.json');
  assert.equal(c.sample, true);
  assert.ok(c.items.length);
  for (const i of c.items) assert.equal(i.sample, true);
});

test('i18n en + id same keys, no untranslated', () => {
  const en = json('src/data/i18n/en.json');
  const id = json('src/data/i18n/id.json');
  const flat = (o, pre = '', acc = []) => { for (const k of Object.keys(o)) { const key = pre + k; if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) flat(o[k], key + '.', acc); else acc.push(key); } return acc; };
  const a = flat(en).sort(); const b = flat(id).sort();
  assert.deepEqual(a, b, 'en and id key sets must match');
  assert.ok(en.footer && id.footer, 'footer purpose localized');
  assert.ok(en.nav.language && id.nav.language);
});
