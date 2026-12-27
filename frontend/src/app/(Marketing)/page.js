import Link from 'next/link';
export default function Home() {
  return <section className="hero">
    <div><h1>Cả nhóm làm việc trên cùng một bảng</h1>
    <p>Giao việc, kéo thả task và trò chuyện. Mọi thay đổi hiện ngay cho mọi người.</p>
    <Link href="/login" className="cta">Bắt đầu miễn phí</Link></div>
    <div className="cols">{[['todo', 'To do', 'Viết tài liệu'], ['doing', 'In Progress', 'Chat real-time'], ['done', 'Done', 'Thiết kế database']].map(([s, l, t]) => <div key={s} className={`col ${s}`}><h3>{l}</h3><div className="card">{t}</div></div>)}</div>
  </section>;
}