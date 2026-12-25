// Serves site/ on this computer only, with the same headers the live site sends (read from vercel.json).
// Usage: node tests/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', 'site'), port = Number(process.argv[2]) || 8110;
const headers = JSON.parse(await fs.readFile(path.join(here, '..', 'vercel.json'), 'utf8')).headers[0].headers.filter(h => h.key !== 'Strict-Transport-Security').map(h => [h.key, h.value]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
http.createServer(async (req, res) => {
  let file = root;
  try { file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { /* falls through to 404 */ }
  if (file === root + path.sep) file = path.join(root, 'index.html');
  let code = 200, body;
  try { if (!file.startsWith(root + path.sep)) throw 0; body = await fs.readFile(file); } catch { code = 404; file = path.join(root, '404.html'); body = await fs.readFile(file); }
  res.writeHead(code, Object.fromEntries([...headers, ['Content-Type', TYPES[path.extname(file)] || 'application/octet-stream'], ['Cache-Control', 'no-store']])); res.end(body);
}).listen(port, '127.0.0.1', () => console.log(`Coin Quest: http://127.0.0.1:${port}/`));
