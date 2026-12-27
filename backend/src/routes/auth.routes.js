import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { one, run } from '../database/db.js';
import { requireAuth } from '../middleware/auth.js';
import { fail, text, optional } from '../middleware/validate.js';
const r = Router();
const login = (req, res, id) => req.session.regenerate(() => { req.session.uid = id; res.json({ ok: true }); });
const password = v => text(v, 72).length >= 8 ? v : fail(400, 'Mật khẩu từ 8 ký tự');
const email = v => /^\S+@\S+\.\S+$/.test(v) ? text(v).toLowerCase() : fail(400, 'Email không hợp lệ');
r.post('/register', (req, res) => {
  const name = text(req.body.name), mail = email(req.body.email), pw = password(req.body.password);
  if (one('SELECT 1 FROM users WHERE email=?', mail)) fail(409, 'Email đã tồn tại');
  login(req, res, run('INSERT INTO users(name,email,hash) VALUES(?,?,?)', name, mail, bcrypt.hashSync(pw, 10)).lastInsertRowid);
});
r.post('/login', (req, res) => {
  const u = one('SELECT * FROM users WHERE email=?', text(req.body.email).toLowerCase());
  if (!u || !bcrypt.compareSync(text(req.body.password, 72), u.hash)) fail(401, 'Sai email hoặc mật khẩu');
  login(req, res, u.id);
});
r.post('/logout', (req, res) => req.session.destroy(() => res.clearCookie('sid').json({ ok: true })));
r.get('/me', requireAuth, (req, res) => res.json(one('SELECT id,name,email,avatar FROM users WHERE id=?', req.uid)));
r.patch('/me', requireAuth, (req, res) => {
  const mail = email(req.body.email), avatar = optional(req.body.avatar, 500);
  if (one('SELECT 1 FROM users WHERE email=? AND id<>?', mail, req.uid)) fail(409, 'Email đã tồn tại');
  run('UPDATE users SET name=?,email=?,avatar=? WHERE id=?', text(req.body.name), mail, avatar, req.uid);
  res.json({ ok: true });
});
r.patch('/me/password', requireAuth, (req, res) => {
  if (!bcrypt.compareSync(text(req.body.old, 72), one('SELECT hash FROM users WHERE id=?', req.uid).hash)) fail(400, 'Mật khẩu cũ sai');
  run('UPDATE users SET hash=? WHERE id=?', bcrypt.hashSync(password(req.body.password), 10), req.uid);
  run("DELETE FROM sessions WHERE json_extract(data,'$.uid')=? AND sid<>?", req.uid, req.sessionID);
  res.json({ ok: true });
});
export default r;