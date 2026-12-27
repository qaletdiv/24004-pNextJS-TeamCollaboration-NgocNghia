'use client';
import { useLive, act } from '@/lib/api';
export default function Notifications() {
  const [list, load] = useLive('/notifications');
  return <><h1>Thông báo</h1>{list?.length === 0 && <p>Chưa có thông báo.</p>}
    {list?.map(n => <div className="card" key={n.id}>{n.read ? n.text : <b>{n.text}</b>} <button onClick={() => act(`/notifications/${n.id}`, 'PATCH', { read: !n.read }).then(load)}>{n.read ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}</button>
      {n.invite_ws && ['accept', 'reject'].map(a => <button key={a} onClick={() => act(`/notifications/${n.id}/${a}`, 'POST').then(load)}>{a === 'accept' ? 'Chấp nhận' : 'Từ chối'}</button>)}</div>)}</>;
}