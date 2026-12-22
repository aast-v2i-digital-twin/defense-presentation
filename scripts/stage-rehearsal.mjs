import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const branding = ['branding/aast-logo.png', 'branding/ccit-logo.png'];
const licenses = ['cinzel', 'cormorant-garamond', 'montserrat'].map((font) => 'fonts/' + font + '-OFL.txt');
const from = resolve(import.meta.dirname, '../dist/presenter');
const destination = process.argv[2];
assert.ok(destination, 'Pass an empty staging directory.');
assert.deepEqual(readdirSync(destination), [], 'Use an empty staging directory.');

const assets = readdirSync(resolve(from, 'assets')).filter((file) =>
  /^[\w-]+\.(js|css|woff2)$/.test(file) || /^illustrative-road-[\w-]+\.jpg$/.test(file));
const entry = readFileSync(resolve(from, 'index.html'), 'utf8');
assert.match(entry, /\| Defense/);
for (const [, file] of entry.matchAll(/\.\/assets\/([^"']+)/g)) {
  assert.ok(assets.includes(file), 'Entry asset missing from the allowlist: ' + file);
}

for (const file of ['index.html', ...branding, ...licenses, ...assets.map((name) => 'assets/' + name)]) {
  const target = resolve(destination, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(from, file), target);
}
writeFileSync(resolve(destination, '.nojekyll'), '');
