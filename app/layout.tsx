
export const metadata = { title: "PomyslBox", description: "Pudełko na pomysły" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>
        <header>
          <div className="nav">
            <a className="brand" href="/">PomyslBox</a>
            <div>
              <a className="btn" href="/login">Zaloguj</a>
              <a className="btn primary" href="/signup" style={{marginLeft:12}}>Załóż firmę</a>
            </div>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="container small">© 2025 PomyslBox</footer>
      </body>
    </html>
  );
}
