'use client';
import Link from 'next/link';
import { useLive, submit, act } from '@/lib/api';
import { useWs } from '@/lib/WsPicker';
export default function Projects() {
  const [ws, picker, cur] = useWs();
  const [list, load] = useLive(ws && `/workspaces/${ws}/projects`, ws);
  const boss = cur && cur.role !== 'member';
  return <><h1>Projects</h1>{picker}
    {boss && <form onSubmit={submit(`/workspaces/${ws}/projects`, load)}><input name="name" placeholder="Tên project" required /><input name="description" placeholder="Mô tả" /><input name="deadline" type="date" /><button>Tạo</button></form>}
    {list?.map(p => <div className="card" key={p.id}><Link href={`/projects/${p.id}`}><b>{p.name}</b></Link> {p.description} · hạn {p.deadline || 'chưa đặt'} · <progress max="100" value={p.progress} /> {p.progress}%
      {boss && <> <select value={p.status} onChange={e => act(`/projects/${p.id}`, 'PATCH', { status: e.target.value }).then(load)}><option value="active">Đang làm</option><option value="paused">Tạm dừng</option><option value="completed">Hoàn thành</option></select>
        <button onClick={() => { const name = prompt('Tên mới', p.name); if (name) act(`/projects/${p.id}`, 'PATCH', { name }).then(load); }}>Sửa tên</button>
        <button onClick={() => confirm('Xoá project?') && act(`/projects/${p.id}`, 'DELETE').then(load)}>Xoá</button></>}</div>)}</>;
}