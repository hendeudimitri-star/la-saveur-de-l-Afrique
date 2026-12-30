import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const DAY = 86400000;
const sha = (s) => createHash('sha256').update(s).digest('hex');

export async function hashPassword(password) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scryptAsync(password, salt, 64)).toString('hex')}`;
}
export async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(await scryptAsync(password, Buffer.from(salt, 'hex'), 64), Buffer.from(hash, 'hex'));
}
// Même durée de calcul que l'adresse existe ou non.
export const DUMMY_HASH = await hashPassword(randomBytes(12).toString('hex'));

const readCookie = (req) => /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1];

export function sessions({ db }) {
  return {
    create(req, res, userId) {
      const token = randomBytes(32).toString('hex');
      db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
      db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(sha(token), userId, Date.now() + 7 * DAY);
      res.cookie('sid', token, { httpOnly: true, sameSite: 'strict', secure: req.secure, maxAge: 7 * DAY, path: '/' });
    },
    user(req) {
      const token = readCookie(req);
      return token && db.prepare('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires > ?').get(sha(token), Date.now());
    },
    destroy(req, res) {
      const token = readCookie(req);
      if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(sha(token));
      res.clearCookie('sid', { path: '/' });
    },
    destroyOthers(req, userId) {
      db.prepare('DELETE FROM sessions WHERE user_id = ? AND token <> ?').run(userId, sha(readCookie(req) ?? ''));
    },
  };
}

/** Limite par adresse IP : `max` appels par fenêtre. */
export function limiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (hits.size > 5000) for (const [k, h] of hits) if (h.reset < now) hits.delete(k);
    let h = hits.get(req.ip);
    if (!h || h.reset < now) hits.set(req.ip, h = { n: 0, reset: now + windowMs });
    h.n += 1;
    if (h.n > max) return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
    return next();
  };
}
