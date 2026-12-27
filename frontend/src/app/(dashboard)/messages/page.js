'use client';
import { useEffect, useState } from 'react';
import { useLive, act, getSocket } from '@/lib/api';
import { useWs } from '@/lib/WsPicker';
export default function Messages() {
  const [ws, picker] = useWs();
  const [msgs, load] = useLive(ws && `/workspaces/${ws}/messages`, ws);
  const [members] = useLive(ws && `/workspaces/${ws}/members`, ws);
  const [me] = useLive('/me'), [body, setBody] = useState(''), [typing, setTyping] = useState('');
  useEffect(() => { const s = getSocket(); let timer; const on = id => { setTyping(members?.find(m => m.id === id)?.name || ''); clearTimeout(timer); timer = setTimeout(() => setTyping(''), 2000); }; s.on('typing', on); return () => { s.off('typing', on); clearTimeout(timer); }; }, [members]);
  const send = async e => { e.preventDefault(); if (body.trim() && await act(`/workspaces/${ws}/messages`, 'POST', { body, clientId: crypto.randomUUID() })) { setBody(''); load(); } };
  return <><h1>Chat</h1>{picker}<p>{members?.map(m => `${m.online ? '🟢' : '⚪'} ${m.name}  `)}</p>
    {msgs?.map(m => <div className={`bubble ${m.user === me?.id ? 'mine' : ''}`} key={m.id}><b>{m.name}:</b> {m.body}{m.user === me?.id && <> <button onClick={() => { const b = prompt('Sửa tin', m.body); if (b) act(`/workspaces/${ws}/messages/${m.id}`, 'PATCH', { body: b }).then(load); }}>Sửa</button><button onClick={() => act(`/workspaces/${ws}/messages/${m.id}`, 'DELETE').then(load)}>Xoá</button></>}</div>)}
    <p>{typing && `${typing} đang nhập…`}</p><form onSubmit={send}><input value={body} onChange={e => { setBody(e.target.value); getSocket().emit('typing'); }} placeholder="Tin nhắn" /><button>Gửi</button></form></>;
}