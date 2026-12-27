'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
export async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { if (res.status === 401 && path !== '/login') location.href = '/login'; throw new Error(data.error || 'Không kết nối được'); }
  return data;
}
export const act = (...a) => api(...a).catch(e => alert(e.message));
let socket;
export const getSocket = () => socket ??= io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000', { withCredentials: true });
export const resetSocket = () => { socket?.disconnect(); socket = undefined; };
// Tải dữ liệu, tự tải lại khi server báo thay đổi hoặc khi kết nối lại
export function useLive(path, ws) {
  const [data, setData] = useState(null), [error, setError] = useState(''), seq = useRef(0);
  const load = useCallback(() => { const n = ++seq.current; if (path) api(path).then(d => { if (n === seq.current) { setData(d); setError(''); } }).catch(e => { if (n === seq.current) setError(e.message); }); }, [path]);
  useEffect(() => {
    setData(null); load();
    const s = getSocket(), join = () => { if (ws) s.emit('join', ws); load(); };
    if (ws && s.connected) s.emit('join', ws);
    s.on('connect', join).on('changed', load).on('presence', load);
    return () => { s.off('connect', join).off('changed', load).off('presence', load); };
  }, [load, ws]);
  return [data, load, error];
}
export const submit = (path, after, method = 'POST') => async e => {
  e.preventDefault(); const form = e.currentTarget;
  try { await api(path, method, Object.fromEntries(new FormData(form))); if (method === 'POST') form.reset(); after?.(); } catch (err) { alert(err.message); }
};