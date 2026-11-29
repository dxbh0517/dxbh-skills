"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container status">
      <h1>This page dropped its connection.</h1>
      <p>
        Something failed while rendering it{error.digest ? <> (digest <span className="code">{error.digest}</span>)</> : null}. Try
        again; if it keeps failing, the catalog still works.
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn btn-quiet">
          Go to the catalog
        </Link>
      </div>
    </div>
  );
}
