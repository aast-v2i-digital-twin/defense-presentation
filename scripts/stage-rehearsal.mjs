import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const branding = ['branding/aast-logo.png', 'branding/ccit-logo.png'];
const licenses = ['cinzel', 'cormorant-garamond', 'montserrat'].map((font) => 'fonts/' + font + '-OFL.txt');
const from = resolve(import.meta.dirname, '../dist/presenter');
const destination = process.argv[2];
assert.ok(destination, 'Pass an empty staging directory.');
assert.deepEqual(readdirSync(destination), [], 'Use an empty staging directory.');
const prebuilt = resolve(destination, '.vercel/output');
const staticDir = resolve(prebuilt, 'static');

const assets = readdirSync(resolve(from, 'assets')).filter((file) =>
  /^[\w-]+\.(js|css|woff2)$/.test(file) || /^illustrative-road-[\w-]+\.jpg$/.test(file));
const entry = readFileSync(resolve(from, 'index.html'), 'utf8');
assert.match(entry, /\| Defense/);
for (const [, file] of entry.matchAll(/\.\/assets\/([^"']+)/g)) {
  assert.ok(assets.includes(file), 'Entry asset missing from the allowlist: ' + file);
}

const { VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID } = process.env;
assert.match(VERCEL_ORG_ID ?? '', /^team_[A-Za-z0-9]+$/);
assert.match(VERCEL_PROJECT_ID ?? '', /^prj_[A-Za-z0-9]+$/);
assert.ok(VERCEL_TOKEN, 'Deployment needs a Vercel token.');
const protection = await fetch(
  'https://api.vercel.com/v9/projects/' + VERCEL_PROJECT_ID + '?teamId=' + VERCEL_ORG_ID,
  { headers: { Authorization: 'Bearer ' + VERCEL_TOKEN }, signal: AbortSignal.timeout(15000) },
);
assert.ok(protection.ok, 'Vercel project verification failed (HTTP ' + protection.status + ').');
const project = await protection.json();
assert.equal(project.name, 'aast-v2i-defense-rehearsal');
assert.equal(project.ssoProtection?.deploymentType, 'all', 'All deployment URLs must require authentication.');
assert.notEqual(project.ssoProtection?.enabled, false);

for (const file of ['index.html', ...branding, ...licenses, ...assets.map((name) => 'assets/' + name)]) {
  const target = resolve(staticDir, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(from, file), target);
}
writeFileSync(resolve(prebuilt, 'config.json'), JSON.stringify({ version: 3 }));
writeFileSync(resolve(destination, '.vercel/project.json'), JSON.stringify({
  projectName: project.name, projectId: VERCEL_PROJECT_ID, orgId: VERCEL_ORG_ID,
}));
