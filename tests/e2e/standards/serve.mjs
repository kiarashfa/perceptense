// Serves a built folder the way GitHub Pages does, for the e2e tests.
//   node serve.mjs <dir> <base> <port>
// A directory answers with its index.html (a missing trailing slash redirects), `/x` falls back to
// `x.html`, and every other path answers 404 with the site's own 404.html.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const [dirArg, baseArg = '/', portArg = '4400'] = process.argv.slice(2);
const dir = path.resolve(dirArg ?? 'dist');
const base = baseArg.endsWith('/') ? baseArg : `${baseArg}/`;

if (!fs.existsSync(dir)) {
  console.error(`No build found in ${dir}. Build the site before the e2e tests.`);
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
};

const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();
const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();

function send(res, status, file) {
  const type = TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-cache' });
  return fs.createReadStream(file).pipe(res);
}

function notFound(res) {
  const page = path.join(dir, '404.html');
  if (isFile(page)) return send(res, 404, page);
  res.writeHead(404, { 'content-type': 'text/plain' });
  return res.end('Not found');
}

http
  .createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    } catch {
      return notFound(res);
    }
    if (!pathname.startsWith(base)) {
      // The bare site root: a project site is not served there.
      return notFound(res);
    }
    const rel = pathname.slice(base.length);
    const target = path.join(dir, rel);
    if (path.relative(dir, target).startsWith('..')) return notFound(res);
    if (isDir(target)) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { location: `${pathname}/${new URL(req.url, 'http://x').search}` });
        return res.end();
      }
      const index = path.join(target, 'index.html');
      return isFile(index) ? send(res, 200, index) : notFound(res);
    }
    if (isFile(target)) return send(res, 200, target);
    if (isFile(`${target}.html`)) return send(res, 200, `${target}.html`);
    return notFound(res);
  })
  .listen(Number(portArg), '127.0.0.1', () => {
    console.log(`Serving ${dir} at http://localhost:${portArg}${base}`);
  });
