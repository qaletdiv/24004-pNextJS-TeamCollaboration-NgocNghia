import { Router } from 'express';
import { all, one, run } from '../database/db.js';
import { access } from '../middleware/auth.js';
import { fail, text, optional, date, pick } from '../middleware/validate.js';
import { changed, ping } from '../realtime.js';
const r = Router();
r.patch('/projects/:id', access('project', 'owner', 'admin'), (req, res) => {
  const p = { ...req.item, ...req.body };
  run('UPDATE projects SET name=?,description=?,deadline=?,status=? WHERE id=?', text(p.name), optional(p.description), date(p.deadline), pick(p.status, ['active', 'paused', 'completed']), req.item.id);
  changed(req.item.ws); res.json({ ok: true });
});
r.delete('/projects/:id', access('project', 'owner', 'admin'), (req, res) => { run('DELETE FROM projects WHERE id=?', req.item.id); changed(req.item.ws); res.json({ ok: true }); });
r.route('/projects/:id/tasks').all(access('project'))
  .get((req, res) => res.json({ project: req.item, tasks: all('SELECT t.*,u.name who FROM tasks t LEFT JOIN users u ON u.id=t.assignee WHERE t.project=?', req.item.id) }))
  .post((req, res) => { run('INSERT INTO tasks(project,title) VALUES(?,?)', req.item.id, text(req.body.title)); changed(req.item.ws); res.json({ ok: true }); });
r.route('/tasks/:id').all(access('task'))
  .get((req, res) => res.json({ task: req.item, comments: all('SELECT c.*,u.name FROM comments c JOIN users u ON u.id=c.user WHERE task=?', req.item.id), members: all('SELECT u.id,u.name FROM members m JOIN users u ON u.id=m.user WHERE ws=?', req.item.ws) }))
  .patch((req, res) => {
    const t = { ...req.item, ...req.body }, who = Number(t.assignee) || null;
    if (who && !one('SELECT 1 FROM members WHERE ws=? AND user=?', req.item.ws, who)) fail(400, 'Người làm không thuộc workspace');
    run('UPDATE tasks SET title=?,description=?,status=?,assignee=?,deadline=?,updated=CURRENT_TIMESTAMP WHERE id=?', text(t.title), optional(t.description), pick(t.status, ['todo', 'doing', 'done']), who, date(t.deadline), req.item.id);
    if (who && who !== req.item.assignee) { run('INSERT INTO notifications(user,text) VALUES(?,?)', who, `Bạn được giao: ${t.title}`); ping(who); }
    changed(req.item.ws); res.json({ ok: true });
  })
  .delete((req, res) => { if (req.role === 'member') fail(403, 'Chỉ Owner/Admin được xoá'); run('DELETE FROM tasks WHERE id=?', req.item.id); changed(req.item.ws); res.json({ ok: true }); });
r.post('/tasks/:id/comments', access('task'), (req, res) => { run('INSERT INTO comments(task,user,body) VALUES(?,?,?)', req.item.id, req.uid, text(req.body.body, 2000)); changed(req.item.ws); res.json({ ok: true }); });
export default r;