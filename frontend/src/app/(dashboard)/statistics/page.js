'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useLive } from '@/lib/api';
export default function Statistics() {
  const [all] = useLive('/stats'), [p, setP] = useState('');
  if (!all) return <p>Đang tải…</p>;
  const rows = all.filter(t => !p || t.project === p);
  const group = key => Object.entries(rows.reduce((a, t) => ({ ...a, [t[key] || 'Chưa giao']: (a[t[key] || 'Chưa giao'] || 0) + 1 }), {}));
  const chart = (title, key) => <section className="card"><h3>{title}</h3>{group(key).map(([k, n]) => <p key={k}>{k}: {n} <progress max={rows.length} value={n} /></p>)}</section>;
  const done = rows.filter(t => t.status === 'done').length;
  return <><h1>Thống kê</h1><select value={p} onChange={e => setP(e.target.value)}><option value="">Tất cả project</option>{[...new Set(all.map(t => t.project))].map(n => <option key={n}>{n}</option>)}</select>
    <p>Hoàn thành {rows.length ? Math.round(100 * done / rows.length) : 0}% ({done}/{rows.length})</p>
    {chart('Theo trạng thái', 'status')}{chart('Theo thành viên', 'who')}
    <section className="card"><h3>Quá hạn</h3>{rows.filter(t => t.late).map(t => <p key={t.id}><Link href={`/tasks/${t.id}`}>{t.title}</Link></p>)}</section></>;
}