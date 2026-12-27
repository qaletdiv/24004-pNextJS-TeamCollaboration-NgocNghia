'use client';
import { useState } from 'react';
import { submit, resetSocket } from '@/lib/api';
export default function Login() {
  const [reg, setReg] = useState(false);
  return <form className="auth" onSubmit={submit(reg ? '/register' : '/login', () => { resetSocket(); location.href = '/dashboard'; })}>
    <img src="/logo.png" alt="Logo T & N" width="140" height="140" />
    <h1>{reg ? 'Đăng ký' : 'Đăng nhập'}</h1>
    {reg && <input name="name" placeholder="Họ tên" required />}
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Mật khẩu" minLength={8} required />
    <button>{reg ? 'Đăng ký' : 'Đăng nhập'}</button>
    <button type="button" className="ghost" onClick={() => setReg(!reg)}>{reg ? 'Đã có tài khoản' : 'Tạo tài khoản'}</button>
  </form>;
}