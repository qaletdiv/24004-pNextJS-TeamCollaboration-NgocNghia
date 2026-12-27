import Shell from '../lib/Shell';
import './globals.css';

export const metadata = { title: 'CollabSpace' };

export default function Layout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}