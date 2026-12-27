import { Router } from 'express';
import { all, one, run } from '../database/db.js';
import { access } from '../middleware/auth.js';
import { fail, text, optional, date, pick } from '../middleware/validate.js';
import { changed, ping, kick, isOnline } from '../realtime.js';
const r = Router(), boss = ['owner', 'admin'];
r.get('/', (req, res) => res.json(all('SELECT w.*,m.role FROM workspaces w JOIN members m ON m.ws=w.id WHERE m.user=?', req.uid)));
r.post('/', (req, res) => {
  const id = run('INSERT INTO workspaces(name,description) VALUES(?,?)', text(req.body.name), optional(req.body.description)).lastInsertRowid;
  run("INSERT INTO members VALUES(?,?,'owner')", id, req.uid); res.json({ id });
});
r.patch('/:id', access('ws', ...boss), (req, res) => { run('UPDATE workspaces SET name=? WHERE id=?', text(req.body.name), req.item.id); changed(req.item.id); res.json({ ok: true }); });
r.delete('/:id', access('ws', 'owner'), (req, res) => { run('DELETE FROM workspaces WHERE id=?', req.item.id); changed(req.item.id); res.json({ ok: true }); });
r.get('/:id/members', access('ws'), (req, res) => res.json(all('SELECT u.id,u.name,u.email,m.role FROM members m JOIN users u ON u.id=m.user WHERE m.ws=?', req.item.id).map(u => ({ ...u, online: isOnline(u.id) }))));
r.post('/:id/invite', access('ws', ...boss), (req, res) => {
  const u = one('SELECT id FROM users WHERE email=?', text(req.body.email).toLowerCase()) || fail(404, 'Người này chưa đăng ký');
  run('INSERT OR REPLACE INTO notifications(user,text,invite_ws,key) VALUES(?,?,?,?)', u.id, `Lời mời vào ${req.item.name}`, req.item.id, `inv:${req.item.id}:${u.id}`);
  ping(u.id); res.json({ ok: true });
});
r.route('/:id/members/:user')
  .all(access('ws', 'owner'), (req, res, next) => { if (Number(req.params.user) === req.uid) fail(400, 'Không thể tự đổi/xoá Owner'); next(); })
  .patch((req, res) => { run('UPDATE members SET role=? WHERE ws=? AND user=?', pick(req.body.role, ['admin', 'member']), req.item.id, req.params.user); changed(req.item.id); res.json({ ok: true }); })
  .delete((req, res) => { run('DELETE FROM members WHERE ws=? AND user=?', req.item.id, req.params.user); run('UPDATE tasks SET assignee=NULL WHERE assignee=? AND project IN (SELECT id FROM projects WHERE ws=?)', req.params.user, req.item.id); kick(req.item.id, req.params.user); changed(req.item.id); ping(Number(req.params.user)); res.json({ ok: true }); });
r.route('/:id/projects').all(access('ws'))
  .get((req, res) => res.json(all(`SELECT p.*,COALESCE(ROUND(100.0*SUM(t.status='done')/COUNT(t.id)),0) progress FROM projects p LEFT JOIN tasks t ON t.project=p.id WHERE p.ws=? GROUP BY p.id`, req.item.id)))
  .post((req, res) => { if (!boss.includes(req.role)) fail(403, 'Không có quyền'); run('INSERT INTO projects(ws,name,description,deadline) VALUES(?,?,?,?)', req.item.id, text(req.body.name), optional(req.body.description), date(req.body.deadline)); changed(req.item.id); res.json({ ok: true }); });
r.route('/:id/messages').all(access('ws'))
  .get((req, res) => res.json(all('SELECT m.id,m.body,m.user,u.name FROM messages m JOIN users u ON u.id=m.user WHERE m.ws=? AND m.id<? ORDER BY m.id DESC LIMIT 50', req.item.id, Number(req.query.before) || 1e15).reverse()))
  .post((req, res) => { run('INSERT OR IGNORE INTO messages(ws,user,body,client_id) VALUES(?,?,?,?)', req.item.id, req.uid, text(req.body.body, 2000), text(req.body.clientId, 64)); changed(req.item.id); res.json({ ok: true }); });
r.route('/:id/messages/:msg').all(access('ws'), (req, res, next) => { req.msg = one('SELECT id FROM messages WHERE id=? AND ws=? AND user=?', req.params.msg, req.item.id, req.uid) || fail(403, 'Không có quyền'); next(); })
  .patch((req, res) => { run('UPDATE messages SET body=? WHERE id=?', text(req.body.body, 2000), req.msg.id); changed(req.item.id); res.json({ ok: true }); })
  .delete((req, res) => { run('DELETE FROM messages WHERE id=?', req.msg.id); changed(req.item.id); res.json({ ok: true }); });
export default r;