// Local stand-in for Vercel: runs the real handlers against an in-memory Postgres (PGlite).
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { createHandlers } from '../api/_lib/books.js';

export async function startServer({ port = 0, editCode = 'letmein', staticDir } = {}) {
  const db = new PGlite();
  await db.exec(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await db.exec(readFileSync(new URL('../db/seed.sql', import.meta.url), 'utf8'));
  const sql = async (strings, ...values) =>
    (await db.query(strings.reduce((q, s, i) => q + `$${i}` + s), values)).rows;
  const h = createHandlers(sql, editCode);
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const m = url.pathname.match(/^\/api\/books(?:\/(\d+))?$/);
    if (m) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString();
      try { req.body = raw ? JSON.parse(raw) : undefined; } catch { req.body = raw; }
      req.query = { id: m[1] };
      try { return await (m[1] ? h.item(req, res) : h.collection(req, res)); }
      catch (e) { res.statusCode = 500; return res.end(String(e)); }
    }
    if (!staticDir) { res.statusCode = 404; return res.end(); }
    let p = join(staticDir, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!existsSync(p)) { res.statusCode = 404; return res.end(); }
    res.setHeader('content-type', types[extname(p)] || 'application/octet-stream');
    res.end(readFileSync(p));
  });
  await new Promise((r) => server.listen(port, r));
  return { server, url: `http://localhost:${server.address().port}`, close: () => { server.close(); return db.close(); } };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const s = await startServer({ port: 8788, staticDir: new URL('../dist', import.meta.url).pathname });
  console.log('Local site at', s.url);
}
