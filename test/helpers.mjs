import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(__dirname, '..');
export const DIST = join(ROOT, 'dist');

export function build() {
  execFileSync('node', [join(ROOT, 'scripts', 'build.mjs')], { cwd: ROOT, stdio: 'ignore', env: { ...process.env, NO_COLOR: '1' } });
}

export function read(p) { return readFileSync(join(ROOT, p), 'utf8'); }
export function distRead(p) { return readFileSync(join(DIST, p), 'utf8'); }
export function distHas(p) { return existsSync(join(DIST, p)); }
export function json(p) { return JSON.parse(read(p)); }

export function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}

const EM_DASH = /—/;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
export function hasEmDash(s) { return EM_DASH.test(s); }
export function hasEmoji(s) { return EMOJI.test(s); }
