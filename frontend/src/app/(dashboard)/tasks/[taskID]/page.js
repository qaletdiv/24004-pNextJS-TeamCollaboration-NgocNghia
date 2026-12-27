'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useLive, submit, act, getSocket } from '@/lib/api';
export default function Task() {
  const { id } = useParams(), router = useRouter();
  const [d, load, error] = useLive(`/tasks/${id}`);
  const ws = d?.task.ws;
  useEffect(() => { if (!ws) return; const s = getSocket(), join = () => s.emit('join', ws); join(); s.on('connect', join); return () => { s.off('connect', join); }; }, [ws]);
  if (!d) return <p>{error || 'Đang tải…'}</p>;
  const t = d.task;
  return <><h1>Chi tiết task</h1>
    <form key={JSON.stringify(t)} onSubmit={submit(`/tasks/${id}`, load, 'PATCH')}>
      <input name="title" defaultValue={t.title} required /><br /><textarea name="description" defaultValue={t.description || ''} placeholder="Mô tả" /><br />
      <select name="status" defaultValue={t.status}><option value="todo">To do</option><option value="doing">In Progress</option><option value="done">Done</option></select>
      <select name="assignee" defaultValue={t.assignee || ''}><option value="">Chưa giao</option>{d.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      <input type="date" name="deadline" defaultValue={t.deadline || ''} /><button>Lưu</button></form>
    <button onClick={() => confirm('Xoá task?') && act(`/tasks/${id}`, 'DELETE').then(r => r && router.push(`/projects/${t.project}`))}>Xoá task</button>
    <h3>Bình luận</h3>{d.comments.map(c => <p key={c.id}><b>{c.name}:</b> {c.body}</p>)}
    <form onSubmit={submit(`/tasks/${id}/comments`, load)}><input name="body" required /><button>Gửi</button></form></>;
}