"use client";

import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main className="container status">
          <h1>The site failed to load.</h1>
          <p>Reload the page. If it keeps failing, the skills are all on GitHub under dxbh0517.</p>
          <div className="actions">
            <button type="button" className="btn" onClick={reset}>
              Reload
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
