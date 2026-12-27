import { Router } from 'express';
import { all, one, run } from '../database/db.js';
import { fail } from '../middleware/validate.js';
import { changed } from '../realtime.js';
const r = Router();
const mine = `FROM tasks t JOIN projects p ON p.id=t.project JOIN members m ON m.ws=p.ws AND m.user=?`;
r.get('/dashboard', (req, res) => res.json({
  projects: all('SELECT p.id,p.name FROM projects p JOIN members m ON m.ws=p.ws AND m.user=?', req.uid),
  counts: all(`SELECT t.status,COUNT(*) n ${mine} GROUP BY t.status`, req.uid),
  myTasks: all(`SELECT t.id,t.title,t.status,t.deadline ${mine} WHERE t.assignee=? ORDER BY t.deadline`, req.uid, req.uid),
  recent: all(`SELECT t.id,t.title,t.updated ${mine} ORDER BY t.updated DESC LIMIT 8`, req.uid)
}));
r.get('/stats', (req, res) => res.json(all(`SELECT p.name project,t.status,u.name who,t.title,t.id,(t.deadline<date('now','localtime') AND t.status<>'done') late ${mine} LEFT JOIN users u ON u.id=t.assignee`, req.uid)));
r.get('/notifications', (req, res) => {
  // Tạo nhắc hạn (mỗi task một lần cho mỗi deadline)
  run(`INSERT OR IGNORE INTO notifications(user,text,key) SELECT t.assignee,'Sắp đến hạn: '||t.title,'due:'||t.id||':'||t.deadline||':'||t.assignee FROM tasks t WHERE t.assignee=? AND t.status<>'done' AND t.deadline<=date('now','localtime','+1 day')`, req.uid);
  res.json(all('SELECT * FROM notifications WHERE user=? ORDER BY id DESC LIMIT 50', req.uid));
});
const own = req => one('SELECT * FROM notifications WHERE id=? AND user=?', req.params.id, req.uid) || fail(404, 'Không tìm thấy');
r.patch('/notifications/:id', (req, res) => { run('UPDATE notifications SET read=? WHERE id=?', req.body.read ? 1 : 0, own(req).id); res.json({ ok: true }); });
r.post('/notifications/:id/:answer', (req, res) => {
  const n = own(req);
  if (!n.invite_ws || !one('SELECT 1 FROM workspaces WHERE id=?', n.invite_ws)) fail(400, 'Lời mời không còn hiệu lực');
  if (req.params.answer === 'accept') run("INSERT OR IGNORE INTO members VALUES(?,?,'member')", n.invite_ws, req.uid);
  run('UPDATE notifications SET read=1,invite_ws=NULL,key=NULL WHERE id=?', n.id); changed(n.invite_ws); res.json({ ok: true });
});
export default r;