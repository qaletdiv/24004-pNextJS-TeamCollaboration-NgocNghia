'use client';
import { useLive, submit, act } from '@/lib/api';
import { useWs } from '@/lib/WsPicker';
export default function Workspaces() {
    const [ws, picker, cur] = useWs();
    const [members, load] = useLive(ws && `/workspaces/${ws}/members`, ws);
    const owner = cur?.role === 'owner', boss = owner || cur?.role === 'admin', base = `/workspaces/${ws}`;
    return <><h1>Workspaces</h1>
        <form onSubmit={submit('/workspaces', () => location.reload())}><input name="name" placeholder="Tên workspace" required /><input name="description" placeholder="Mô tả" /><button>Tạo</button></form>
        {picker}
        {boss && <><form onSubmit={submit(base + '/invite', () => alert('Đã gửi lời mời'))}><input name="email" type="email" placeholder="Email người được mời" required /><button>Mời</button></form>
            <form key={ws} onSubmit={submit(base, () => location.reload(), 'PATCH')}><input name="name" defaultValue={cur.name} /><button>Đổi tên</button></form></>}
        {owner && <button onClick={() => confirm('Xoá workspace?') && act(base, 'DELETE').then(() => location.reload())}>Xoá workspace</button>}
        {members?.map(m => <div className="card" key={m.id}>{m.online ? '🟢' : '⚪'} {m.name} ({m.email}) {m.role}
            {owner && m.role !== 'owner' && <> <select value={m.role} onChange={e => act(`${base}/members/${m.id}`, 'PATCH', { role: e.target.value }).then(load)}><option value="admin">admin</option><option value="member">member</option></select><button onClick={() => confirm('Xoá thành viên?') && act(`${base}/members/${m.id}`, 'DELETE').then(load)}>Xoá</button></>}</div>)}</>;
}