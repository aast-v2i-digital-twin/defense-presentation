import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const [mode = 'presenter', port = '4173'] = process.argv.slice(2);
if (!['presenter', 'audience'].includes(mode)) throw new Error('Choose presenter or audience.');
const root = resolve(import.meta.dirname, '..', 'dist', mode);
await stat(resolve(root, 'index.html'));
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json', '.csv': 'text/csv',
};

createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let path;
  let size;
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!path.startsWith(root + sep)) throw new Error('Invalid asset path');
    const file = await stat(path);
    if (!file.isFile()) throw new Error('Expected a file');
    size = file.size;
  } catch {
    res.writeHead(404).end('Local asset not found');
    return;
  }

  const type = types[extname(path)] ?? 'application/octet-stream';
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes' };
  let start = 0;
  let end = size - 1;
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (range) {
      if (range[1]) {
        start = Number(range[1]);
        if (range[2]) end = Math.min(end, Number(range[2]));
      } else {
        start = Math.max(0, size - Number(range[2]));
      }
    }
    if (!range || start > end) {
      res.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + size }).end();
      return;
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(req.headers.range ? 206 : 200, { ...headers, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD' || size === 0) res.end();
  else createReadStream(path, { start, end }).on('error', () => res.destroy()).pipe(res);
}).listen(Number(port), '127.0.0.1', () => console.log(`Local ${mode} at http://127.0.0.1:${port}/`));
