import { one } from '../database/db.js';
import { fail } from './validate.js';
export const requireAuth = (req, res, next) => { if (!req.session.uid) fail(401, 'Hãy đăng nhập'); req.uid = req.session.uid; next(); };
const lookup = {
  ws: 'SELECT id AS ws, * FROM workspaces WHERE id=?',
  project: 'SELECT * FROM projects WHERE id=?',
  task: 'SELECT t.*,p.ws FROM tasks t JOIN projects p ON p.id=t.project WHERE t.id=?'
};
/// Phân quyền: tìm tài nguyên, rồi kiểm tra vai trò trong workspace chứa nó
export const access = (kind, ...roles) => (req, res, next) => {
  const item = one(lookup[kind], req.params.id) || fail(404, 'Không tìm thấy');
  const m = one('SELECT role FROM members WHERE ws=? AND user=?', item.ws, req.uid);
  if (!m || (roles.length && !roles.includes(m.role))) fail(403, 'Không có quyền');
  req.item = item; req.role = m.role; next();
};