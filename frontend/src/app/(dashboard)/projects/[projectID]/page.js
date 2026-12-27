'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { useLive, submit, act, getSocket } from '@/lib/api';
export default function Kanban() {
  const { id } = useParams();
  const [d, load, error] = useLive(`/projects/${id}/tasks`);
  const ws = d?.project.ws;
  useEffect(() => { if (!ws) return; const s = getSocket(), join = () => s.emit('join', ws); join(); s.on('connect', join); return () => { s.off('connect', join); }; }, [ws]);
  if (!d) return <p>{error || 'Đang tải…'}</p>;
  return <><h1>{d.project.name}</h1><form onSubmit={submit(`/projects/${id}/tasks`, load)}><input name="title" placeholder="Task mới" required /><button>Thêm</button></form>
    <div className="cols">{[['todo', 'To do'], ['doing', 'In Progress'], ['done', 'Done']].map(([s, label]) =>
      <div key={s} className={`col ${s}`} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const t = e.dataTransfer.getData('text'); if (t) act(`/tasks/${t}`, 'PATCH', { status: s }).then(load); }}>
        <h3>{label}</h3>{d.tasks.filter(t => t.status === s).map(t => <div key={t.id} className="card" draggable onDragStart={e => e.dataTransfer.setData('text', String(t.id))}><Link href={`/tasks/${t.id}`}>{t.title}</Link><br />{t.who}</div>)}</div>)}</div></>;
}