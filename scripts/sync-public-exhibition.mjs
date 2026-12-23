import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const targetArg = process.argv[2] ?? '../digital-twin/exhibition';
const root = resolve(import.meta.dirname, '..');
const source = resolve(root, 'dist', 'audience');
const destination = resolve(root, targetArg);

if (!existsSync(resolve(source, 'index.html'))) {
  throw new Error('dist/audience/index.html not found. Run `npm run build:audience && npm run verify:build` first.');
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });
console.log(`Synced approved public audience exhibition to ${destination}`);
