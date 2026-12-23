import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { rehearsalEvidence } from './scripts/rehearsal-evidence';

export default defineConfig(({ mode }) => {
  const audience = mode === 'audience';
  const root = resolve(import.meta.dirname, 'apps', audience ? 'audience' : 'defense');
  const outDir = resolve(import.meta.dirname, 'dist', audience ? 'audience' : 'presenter');
  const source = resolve(import.meta.dirname, 'public');
  const localEvidence = resolve(import.meta.dirname, 'private/pptx-audit/original-media');
  const assetDirs = audience ? ['branding', 'fonts', 'models'] : ['branding', 'fonts', 'models', 'images', 'data', 'demos'];

  return {
    root,
    base: './',
    publicDir: false,
    plugins: [
      react(),
      {
        name: 'approved-local-assets',
        configureServer(server) {
          server.middlewares.use((req, _res, next) => {
            const match = /^\/evidence\/([a-z0-9.-]+)$/.exec(req.url ?? '');
            if (!audience && match && Object.hasOwn(rehearsalEvidence, match[1])) {
              const path = resolve(localEvidence, rehearsalEvidence[match[1]]);
              if (existsSync(path)) req.url = '/@fs/' + path.replaceAll('\\', '/');
            }
            const folder = req.url?.split('/')[1];
            if (folder && assetDirs.includes(folder)) req.url = '/@fs/' + source.replaceAll('\\', '/') + req.url;
            next();
          });
        },
        closeBundle() {
          mkdirSync(outDir, { recursive: true });
          for (const dir of assetDirs) {
            const from = resolve(source, dir);
            if (existsSync(from)) cpSync(from, resolve(outDir, dir), {
              recursive: true,
              filter: (path) => !path.endsWith('.gitkeep'),
            });
          }
          if (!audience) {
            const evidence = resolve(outDir, 'evidence');
            for (const [name, original] of Object.entries(rehearsalEvidence)) {
              const path = resolve(localEvidence, original);
              if (!existsSync(path)) continue;
              mkdirSync(evidence, { recursive: true });
              cpSync(path, resolve(evidence, name));
            }
          }
        },
      },
    ],
    server: { fs: { allow: [import.meta.dirname], deny: ['.env', '.env.*', '*.{crt,pem,pptx,private.json}', '**/.git/**', '**/private/**/*.json'] } },
    build: { outDir, emptyOutDir: true },
  };
});
