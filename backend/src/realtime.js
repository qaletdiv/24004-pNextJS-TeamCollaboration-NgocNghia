import { Server } from 'socket.io';
import { one } from './database/db.js';
let io;
const online = new Map();
export function initRealtime(http, session, origin) {
  io = new Server(http, { cors: { origin, credentials: true }, allowRequest: (req, cb) => cb(null, req.headers.origin === origin) });
  io.engine.use(session);
  const presence = () => io.emit('presence');
  io.on('connection', s => {
    const uid = s.request.session?.uid;
    if (!uid) return s.disconnect();
    s.join(`user:${uid}`);
    online.set(uid, (online.get(uid) || 0) + 1); presence();
    s.on('join', ws => {
      for (const r of s.rooms) if (r.startsWith('ws:')) s.leave(r);
      if (one('SELECT 1 FROM members WHERE ws=? AND user=?', Number(ws), uid)) s.join(`ws:${Number(ws)}`);
    });
    s.on('typing', () => { for (const r of s.rooms) if (r.startsWith('ws:')) s.to(r).emit('typing', uid); });
    s.on('disconnect', () => { const n = online.get(uid) - 1; n ? online.set(uid, n) : online.delete(uid); presence(); });
  });
}
export const isOnline = id => online.has(id);
export const changed = ws => io.to(`ws:${ws}`).emit('changed');
export const ping = user => io.to(`user:${user}`).emit('changed');
export const kick = (ws, user) => io.in(`user:${user}`).socketsLeave(`ws:${ws}`);