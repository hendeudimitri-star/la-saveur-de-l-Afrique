import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDb } from './db.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dev = process.argv.includes('--dev');
const port = Number(process.env.PORT) || (dev ? 5173 : 3000);
const dataDir = path.resolve(process.env.DATA_DIR || path.join(root, 'data'));
const uploadsDir = path.join(dataDir, 'uploads');
mkdirSync(uploadsDir, { recursive: true });

const store = openDb(path.join(dataDir, 'site.db'));
const setupCode = randomBytes(4).toString('hex').toUpperCase();

let vite;
let template;
if (dev) {
  const { createServer } = await import('vite');
  vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom' });
  template = (url) => vite.transformIndexHtml(url, readFileSync(path.join(root, 'index.html'), 'utf8'));
} else {
  const html = readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
  template = () => html;
}

const app = createApp({
  store, uploadsDir, setupCode, vite, template, distDir: path.join(root, 'dist'),
  siteUrl: process.env.SITE_URL?.replace(/\/+$/, ''),
  trustProxy: process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : false,
});

// En développement, le serveur reste limité à cet ordinateur.
const server = app.listen(port, dev ? '127.0.0.1' : undefined, (err) => {
  if (err) { console.error(`Impossible de démarrer : ${err.message}`); process.exit(1); }
  console.log(`\n  Site        http://localhost:${port}\n  Back-office http://localhost:${port}/admin`);
  if (!store.db.prepare('SELECT 1 FROM users LIMIT 1').get()) console.log(`\n  Premier lancement. Code d'installation : ${setupCode}`);
  console.log('');
});

const stop = () => server.close(() => { store.db.close(); process.exit(0); });
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
