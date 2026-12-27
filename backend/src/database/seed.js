import bcrypt from 'bcryptjs';
import { one, run } from './db.js';

if (one("SELECT 1 FROM users WHERE email='an@demo.com'")) {
    console.log('Đã có dữ liệu mẫu, bỏ qua.');
    process.exit(0);
}
const add = (sql, ...a) => run(sql, ...a).lastInsertRowid;
const hash = bcrypt.hashSync('password123', 10);
const [an, binh, chi] = [['Nguyễn An', 'an'], ['Trần Bình', 'binh'], ['Lê Chi', 'chi']]
    .map(([name, m]) => add('INSERT INTO users(name,email,hash) VALUES(?,?,?)', name, `${m}@demo.com`, hash));
const ws = add('INSERT INTO workspaces(name,description) VALUES(?,?)', 'Nhóm Demo', 'Workspace mẫu');
for (const [user, role] of [[an, 'owner'], [binh, 'admin'], [chi, 'member']]) run('INSERT INTO members VALUES(?,?,?)', ws, user, role);
const project = (name, days) => add("INSERT INTO projects(ws,name,description,deadline) VALUES(?,?,?,date('now',?))", ws, name, 'Dự án mẫu', `${days} days`);
const web = project('Website CollabSpace', 30), app = project('Ứng dụng di động', 60);
const tasks = [
    [web, 'Thiết kế database', 'done', an, -5], [web, 'API đăng nhập', 'done', binh, -2],
    [web, 'Giao diện Kanban', 'doing', chi, 1], [web, 'Chat real-time', 'doing', an, -1],
    [web, 'Viết tài liệu', 'todo', binh, 7], [app, 'Vẽ wireframe', 'todo', chi, 10]
].map(([p, title, status, who, days]) =>
    add("INSERT INTO tasks(project,title,status,assignee,deadline) VALUES(?,?,?,?,date('now',?))", p, title, status, who, `${days} days`));
run('INSERT INTO comments(task,user,body) VALUES(?,?,?)', tasks[2], an, 'Nhớ làm kéo thả nhé.');
[[an, 'Chào mọi người!'], [binh, 'API đăng nhập xong rồi.'], [chi, 'Mình đang làm Kanban.']]
    .forEach(([user, body], i) => run('INSERT INTO messages(ws,user,body,client_id) VALUES(?,?,?,?)', ws, user, body, `seed-${i}`));
run('INSERT INTO notifications(user,text) VALUES(?,?)', an, 'Bạn được giao: Chat real-time');
console.log('Xong. Đăng nhập: an@demo.com / password123 (cũng có binh@, chi@)');