import { DatabaseSync } from 'node:sqlite';
import { seed } from './seed.js';

export function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS docs (key TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY, type TEXT NOT NULL, position INTEGER NOT NULL, data TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS items_type ON items(type, position);
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, date TEXT NOT NULL, time TEXT NOT NULL,
      guests INTEGER NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', status TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'site', created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS reservations_date ON reservations(date, time);
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL,
      message TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  `);

  const store = {
    db,
    tx(fn) {
      db.exec('BEGIN IMMEDIATE');
      try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
    getDoc: (key) => JSON.parse(db.prepare('SELECT data FROM docs WHERE key = ?').get(key)?.data ?? '{}'),
    setDoc: (key, data) => db.prepare('INSERT INTO docs VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data').run(key, JSON.stringify(data)),
    items: (type) => db.prepare('SELECT id, data FROM items WHERE type = ? ORDER BY position, id').all(type).map((r) => ({ id: r.id, ...JSON.parse(r.data) })),
    addItem(type, data) {
      const { n } = db.prepare('SELECT COALESCE(MAX(position), 0) + 1 AS n FROM items WHERE type = ?').get(type);
      return Number(db.prepare('INSERT INTO items (type, position, data) VALUES (?, ?, ?)').run(type, n, JSON.stringify(data)).lastInsertRowid);
    },
    setItem: (type, id, data) => db.prepare('UPDATE items SET data = ? WHERE id = ? AND type = ?').run(JSON.stringify(data), id, type).changes,
    removeItem: (type, id) => db.prepare('DELETE FROM items WHERE id = ? AND type = ?').run(id, type).changes,
    orderItems(type, ids) {
      const st = db.prepare('UPDATE items SET position = ? WHERE id = ? AND type = ?');
      store.tx(() => ids.forEach((id, i) => st.run(i + 1, id, type)));
    },
  };

  if (!db.prepare('SELECT 1 FROM docs LIMIT 1').get()) store.tx(() => seed(store));
  return store;
}
