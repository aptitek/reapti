import { createServer, type Server } from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

export function startStaticServer(rootDir: string): Promise<{
  server: Server;
  baseUrl: string;
}> {
  const root = resolve(rootDir);
  return new Promise((done) => {
    const server = createServer((req, res) => {
      const clean = (req.url ?? '/').split('?')[0] || '/';
      const rel = clean === '/' ? 'index.html' : clean.slice(1);
      const full = resolve(root, rel);
      if (
        !full.startsWith(`${root}${sep}`) ||
        !existsSync(full) ||
        !statSync(full).isFile()
      ) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      void readFile(full).then((buf) => {
        res.writeHead(200, {
          'Content-Type': MIME[extname(full)] ?? 'application/octet-stream',
        });
        res.end(buf);
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      done({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}
