
import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'Proper - Portfolio',
  description: 'Creative storytelling portfolio'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container nav">
            <Link href="/" className="brand">Proper</Link>
            <nav>
              <Link href="/videos">Videos</Link>
              <Link href="/characters">Characters</Link>
              <Link href="/reactions">GIFs</Link>
              <Link href="/sponsored">Sponsored</Link>
              <Link href="/contact">Contact</Link>
              {process.env.NEXT_PUBLIC_SHOW_ADMIN === 'true' && (
                <Link href="/admin" className="admin-link">Admin</Link>
              )}
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">© {new Date().getFullYear()} Proper</div>
        </footer>
      </body>
    </html>
  );
}
