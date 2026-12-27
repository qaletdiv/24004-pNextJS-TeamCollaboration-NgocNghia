'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, resetSocket } from './api';
const items = [['dashboard', 'Dashboard'], ['workspaces', 'Workspaces'], ['projects', 'Projects'], ['dashboard#tasks', 'My Tasks'], ['messages', 'Messages'], ['notifications', 'Notifications'], ['statistics', 'Statistics'], ['settings', 'Settings']];
export default function Shell({ children }) {
  const path = usePathname(), open = ['/', '/login', '/about'].includes(path);
  const [me, setMe] = useState(null), [menu, setMenu] = useState(true);
  useEffect(() => { document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light'; }, []);
  useEffect(() => { if (!open) api('/me').then(setMe).catch(() => {}); }, [path, open]);
  const theme = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; localStorage.setItem('theme', t); };
  const logout = async () => { await api('/logout', 'POST'); resetSocket(); location.href = '/login'; };
  return <>
    <header><Link href="/" className="brand"><img src="/mark.png" alt="Logo T & N" width="52" height="52" /><b>CollabSpace</b></Link><nav><Link href="/">Trang chủ</Link><Link href="/about">Giới thiệu</Link><Link href="/about#features">Tính năng</Link><Link href="/about#contact">Liên hệ</Link></nav>
      <button className="mode" onClick={theme} aria-label="Đổi giao diện sáng/tối" title="Light / Dark" />
      {open ? <Link href="/login">Đăng nhập / Đăng ký</Link> : <span className="user"><button className="ghost" onClick={() => setMenu(!menu)}>☰</button><i className="avatar">{me?.name?.[0]}</i>{me?.name}<button className="ghost" onClick={logout}>Đăng xuất</button></span>}</header>
    <div className="layout">{!open && menu && <aside>{items.map(([h, l]) => <Link key={l} href={'/' + h} className={path === '/' + h ? 'active' : ''}>{l}</Link>)}</aside>}
      <main>{open || me ? children : <p>Đang tải…</p>}</main></div>
    {open && <footer><img src="/logo.png" alt="" width="40" height="40" /> CollabSpace · support@collabspace.example · <Link href="/about">Điều khoản, bảo mật, FAQ</Link> · Copyright © CollabSpace</footer>}
  </>;
}