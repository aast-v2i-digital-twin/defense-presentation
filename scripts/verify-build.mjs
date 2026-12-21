import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? files(resolve(dir, entry.name)) : [resolve(dir, entry.name)]);
}
for (const mode of ['audience', 'presenter']) {
  const dir = resolve(root, 'dist', mode);
  const all = files(dir);
  const code = all.filter((path) => /\.(js|html|css)$/.test(path)).map((path) => readFileSync(path, 'utf8')).join('\n');
  assert.doesNotMatch(code, /fonts\.googleapis\.com|fonts\.gstatic\.com|<script[^>]*src=["']https?:|@import\s+["']https?:|url\(["']?https?:/);
  for (const logo of ['aast-logo.png', 'ccit-logo.png']) {
    assert.deepEqual(readFileSync(resolve(dir, 'branding', logo)), readFileSync(resolve(root, 'public/branding', logo)));
  }
  if (mode === 'audience') {
    assert.doesNotMatch(code, /defense-local-speaker-notes-v1|Private speaker notes|Presenter console|aast-v2i-defense-v1|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|ghp_[a-zA-Z0-9]{30,}|GOCSPX-/);
    assert.ok(!existsSync(resolve(dir, 'demos')));
    assert.ok(!existsSync(resolve(dir, 'evidence')));
    assert.ok(!all.some((path) => /\.private\.json$|[\\/]private[\\/]|[\\/]\.env(?:\.|$)/.test(path)));
  } else {
    assert.match(code, /defense-local-speaker-notes-v1/);
  }
}
console.log('Verified both builds, branding, runtime asset references and audience isolation.');
