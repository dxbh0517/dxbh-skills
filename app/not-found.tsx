import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container status">
      <h1>No line patched to that address.</h1>
      <p>
        That page returns <span className="code">404</span>. It may have moved when a skill was renamed: press{" "}
        <kbd>/</kbd> to search, or start from the catalog.
      </p>
      <div className="actions">
        <Link href="/skills" className="btn">
          Browse the skills
        </Link>
        <Link href="/try" className="btn btn-quiet">
          Test a request
        </Link>
      </div>
    </div>
  );
}
