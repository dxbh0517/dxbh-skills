import Link from "next/link";
import { fileHref } from "@/lib/search";
import { buildTree, type TreeDir } from "@/lib/tree";

function Dir({ dir, skill, current }: { dir: TreeDir; skill: string; current?: string }) {
  return (
    <ul>
      {dir.dirs.map((d) => (
        <li key={d.path}>
          <span className="dir">{d.name}/</span>
          <Dir dir={d} skill={skill} current={current} />
        </li>
      ))}
      {dir.files.map((f) => (
        <li key={f.path}>
          <Link href={fileHref(skill, f.path)} aria-current={f.path === current ? "page" : undefined}>
            {f.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FileTree({
  skill,
  paths,
  current,
  title = "Files",
  collapsible = true,
}: {
  skill: string;
  paths: string[];
  current?: string;
  title?: string;
  collapsible?: boolean;
}) {
  if (!collapsible) {
    return (
      <nav className="tree tree-inline" aria-label={`${title} in ${skill}`}>
        <Dir dir={buildTree(paths)} skill={skill} current={current} />
      </nav>
    );
  }
  return (
    <nav className="tree" aria-label={`${title} in ${skill}`}>
      <details open>
        <summary>
          {title} ({paths.length})
        </summary>
        <h2>{title}</h2>
        <Dir dir={buildTree(paths)} skill={skill} current={current} />
      </details>
    </nav>
  );
}
