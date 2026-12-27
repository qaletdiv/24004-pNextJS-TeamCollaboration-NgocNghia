'use client';
import { useLive, submit } from '@/lib/api';
export default function Settings() {
  const [me, load] = useLive('/me');
  if (!me) return <p>Đang tải…</p>;
  const theme = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem('theme', t); };
  return <><h1>Hồ sơ và cài đặt</h1>{me.avatar && <img src={me.avatar} alt="Avatar" width="72" />}
    <form onSubmit={submit('/me', () => { alert('Đã lưu'); load(); }, 'PATCH')}><input name="name" defaultValue={me.name} required /><input name="email" type="email" defaultValue={me.email} required /><input name="avatar" defaultValue={me.avatar || ''} placeholder="URL ảnh đại diện" /><button>Lưu hồ sơ</button></form>
    <form onSubmit={submit('/me/password', () => alert('Đã đổi mật khẩu'), 'PATCH')}><input name="old" type="password" placeholder="Mật khẩu cũ" required /><input name="password" type="password" placeholder="Mật khẩu mới" minLength={8} required /><button>Đổi mật khẩu</button></form>
    <button onClick={theme}>Đổi giao diện sáng/tối</button></>;
}