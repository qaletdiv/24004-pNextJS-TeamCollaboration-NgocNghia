'use client';
import Link from 'next/link';
import { useLive } from '@/lib/api';
export default function Dashboard() {
    const [d, , error] = useLive('/dashboard');
    if (!d) return <p>{error || 'Đang tải…'}</p>;
    const n = s => d.counts.find(c => c.status === s)?.n || 0;
    const list = (title, rows, extra, id) => <section id={id} className="card"><h3>{title}</h3>{rows.length ? rows.map(t => <p key={t.id}><Link href={`/tasks/${t.id}`}>{t.title}</Link> {extra(t)}</p>) : <p>Chưa có task.</p>}</section>;
    return <><h1>Dashboard</h1><div className="cols">{[[d.projects.length, 'Project'], [n('doing'), 'Task đang làm'], [n('done'), 'Task đã xong']].map(([v, l]) => <div key={l} className="card stat"><b>{v}</b>{l}</div>)}</div>
        <div>{d.projects.map(p => <Link key={p.id} href={`/projects/${p.id}`} className="card">{p.name} </Link>)}</div>
        {list('My Tasks', d.myTasks, t => `(${t.status}, hạn ${t.deadline || 'chưa đặt'})`, 'tasks')}{list('Hoạt động gần đây', d.recent, t => t.updated + ' UTC')}</>;
}