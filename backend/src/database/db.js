import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const db = new DatabaseSync(process.env.DB_FILE || 'data.db');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
export const all = (s, ...a) => db.prepare(s).all(...a);
export const one = (s, ...a) => db.prepare(s).get(...a);
export const run = (s, ...a) => db.prepare(s).run(...a);
export default db;