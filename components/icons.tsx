// One hand-drawn icon set, 24px grid, stroke only.
type P = { className?: string };
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const SearchIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
);
export const CopyIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="1.5" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></svg>
);
export const CheckIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const SunIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
);
export const MoonIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" /></svg>
);
export const RepoIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true"><path d="M6 3.5h12.5v14H7.5A1.5 1.5 0 0 0 6 19v0a1.5 1.5 0 0 0 1.5 1.5h11" /><path d="M6 19V3.5" /></svg>
);
