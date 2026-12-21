import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const audience = mode === 'audience';
  const root = resolve(import.meta.dirname, 'apps', audience ? 'audience' : 'defense');
  const outDir = resolve(import.meta.dirname, 'dist', audience ? 'audience' : 'presenter');
  const source = resolve(import.meta.dirname, 'public');
  const assetDirs = audience ? ['branding', 'fonts'] : ['branding', 'fonts', 'images', 'data', 'demos'];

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
        },
      },
    ],
    server: { fs: { allow: [import.meta.dirname] } },
    build: { outDir, emptyOutDir: true },
  };
});
