import session from 'express-session';
import { randomBytes } from 'node:crypto';
import { one, run } from '../database/db.js';
class SqliteStore extends session.Store {
  get(sid, cb) { const r = one('SELECT data FROM sessions WHERE sid=? AND expires>?', sid, Date.now()); cb(null, r ? JSON.parse(r.data) : null); }
  set(sid, s, cb) { run('INSERT OR REPLACE INTO sessions VALUES(?,?,?)', sid, JSON.stringify(s), Date.now() + s.cookie.originalMaxAge); cb?.(); }
  destroy(sid, cb) { run('DELETE FROM sessions WHERE sid=?', sid); cb?.(); }
}
const prod = process.env.NODE_ENV === 'production';
if (prod && !process.env.SESSION_SECRET) throw new Error('Thiếu SESSION_SECRET');
export default session({ name: 'sid', store: new SqliteStore(), secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax', secure: prod, maxAge: 7 * 864e5 } });