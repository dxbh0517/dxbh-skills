"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/skills", label: "Skills" },
  { href: "/try", label: "Trigger tester" },
  { href: "/docs/conventions", label: "Conventions" },
];

export function NavLinks({ className }: { className: string }) {
  const path = usePathname();
  return (
    <ul className={className}>
      {LINKS.map((l) => (
        <li key={l.href}>
          <Link href={l.href} aria-current={path === l.href || path.startsWith(`${l.href}/`) ? "page" : undefined}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
