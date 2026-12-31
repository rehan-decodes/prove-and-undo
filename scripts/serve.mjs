// Serves planner/ on this computer, at the same path as GitHub Pages. DIR serves another folder.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL(`../${process.env.DIR ?? 'planner'}/`, import.meta.url));
const base = '/prove-and-undo/';
const types = { '.html': 'text/html; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

export function serve(port) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path === '/') return res.writeHead(302, { location: base }).end();
    const file = join(root, normalize(`/${path.slice(base.length) || 'index.html'}`));
    try {
      if (!path.startsWith(base) || !file.startsWith(root)) throw new Error('outside');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((done, fail) => server.once('error', fail).listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4327);
  await serve(port);
  console.log(`Planner: http://127.0.0.1:${port}${base}`);
}
