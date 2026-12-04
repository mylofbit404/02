import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build, read, json, ROOT, DIST, walk } from './helpers.mjs';


test('zero dependencies', () => {
  const p = json('package.json');
  assert.deepEqual(p.dependencies, {});
  assert.deepEqual(p.devDependencies, {});
  assert.ok(!('postinstall' in (p.scripts || {})));
  assert.ok(!('preinstall' in (p.scripts || {})));
  assert.ok(p.packageManager && p.engines && p.engines.node);
});

test('vercel.json security headers + CSP', () => {
  const v = json('vercel.json');
  assert.equal(v.framework, null);
  assert.equal(v.outputDirectory, 'dist');
  const jsonStr = JSON.stringify(v);
  for (const h of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Content-Security-Policy', 'Strict-Transport-Security', 'Cross-Origin-Opener-Policy', 'Cross-Origin-Resource-Policy']) {
    assert.ok(jsonStr.includes(h), `missing header ${h}`);
  }
  assert.match(jsonStr, /default-src 'self'/);
  assert.match(jsonStr, /object-src 'none'/);
  assert.match(jsonStr, /frame-ancestors 'none'/);
  assert.match(jsonStr, /base-uri 'none'/);
  assert.match(jsonStr, /form-action 'none'/);
  assert.equal(jsonStr.includes('unsafe-eval'), false);
  assert.equal(jsonStr.includes('unsafe-inline') && jsonStr.includes('script-src'), false);
});

test('_headers security', () => {
  const h = read('public/_headers');
  assert.match(h, /Content-Security-Policy/);
  assert.match(h, /X-Content-Type-Options/);
  assert.match(h, /X-Frame-Options/);
  assert.match(h, /Strict-Transport-Security/);
});

test('.gitignore excludes secrets + artifacts', () => {
  const g = read('.gitignore');
  for (const x of ['node_modules', 'dist', '.env', '.DS_Store']) assert.ok(g.includes(x), `gitignore ${x}`);
});

test('no secrets in output', () => {
  const pat = /api[_-]?key|secret|password|BEGIN [A-Z]*PRIVATE KEY/i;
  for (const f of walk(DIST)) {
    if (!/\.(html|js|css|json|txt|xml|svg)$/.test(f)) continue;
    const s = readFileSync(f, 'utf8');
    // allow docs mentioning "no secrets"
    const filtered = s.replace(/no secrets|secret scanning|non-auth|password manager|localStorage/gi, '');
    assert.equal(pat.test(filtered), false, `possible secret in ${f}`);
  }
});

test('no external runtime requests in output', () => {
  const h = readFileSync(join(DIST, 'en', 'index.html'), 'utf8');
  assert.equal(/<script[^>]+src="https?:\/\//.test(h), false, 'no external scripts');
  assert.equal(/<link[^>]+href="https?:\/\/(?!.*schema\.org)/.test(h.replace(/rel="canonical"[^>]*>/g, '').replace(/rel="alternate"[^>]*>/g, '')), false, 'no external css/fonts');
});
