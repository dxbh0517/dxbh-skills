import "server-only";
import { Marked, type Tokens } from "marked";
import { createCssVariablesTheme, createHighlighter, type Highlighter } from "shiki";
import { fileHref } from "./search";
import { safeHref } from "./url";

const theme = createCssVariablesTheme({ name: "dxbh", variablePrefix: "--code-", fontStyle: true });

const LANGS = ["bash", "shell", "python", "javascript", "typescript", "json", "toml", "yaml", "markdown", "tsx", "css", "html", "diff"] as const;

const EXT_LANG: Record<string, string> = {
  py: "python",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  tsx: "tsx",
  json: "json",
  toml: "toml",
  yml: "yaml",
  yaml: "yaml",
  md: "markdown",
  sh: "bash",
  bash: "bash",
  css: "css",
  html: "html",
};

let highlighter: Promise<Highlighter> | null = null;
function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: [theme], langs: [...LANGS] });
  return highlighter;
}

export function langForPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return EXT_LANG[ext] ?? "text";
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

function highlight(hl: Highlighter, code: string, lang: string): string {
  const known = hl.getLoadedLanguages().includes(lang) ? lang : "text";
  return hl.codeToHtml(code.replace(/\n$/, ""), { lang: known, theme: "dxbh" });
}

export async function highlightCode(code: string, lang: string): Promise<string> {
  return highlight(await getHighlighter(), code, lang);
}

export interface RenderOptions {
  /** Skill whose relative links point into the file browser. */
  skill?: string;
  /** Directory of the markdown file inside the skill folder, for relative links. */
  baseDir?: string;
  /** Known file paths inside the skill folder. */
  files?: string[];
  /** Base URL for relative links that are not files of a skill (e.g. a GitHub folder). */
  linkBase?: string;
  /** Shift heading levels so the document fits under the page's h1/h2. */
  headingOffset?: number;
}

function resolveRelative(baseDir: string, href: string): string {
  const parts = (baseDir ? `${baseDir}/${href}` : href).split("/");
  const out: string[] = [];
  for (const p of parts) {
    if (p === "" || p === ".") continue;
    if (p === "..") out.pop();
    else out.push(p);
  }
  return out.join("/");
}

/**
 * Markdown to HTML. Raw HTML in the source is escaped (skill repos are not trusted to
 * inject markup), code is highlighted with shiki using CSS-variable colours, headings
 * get anchors, and relative links into the skill folder go to the file browser.
 */
export async function renderMarkdown(src: string, opts: RenderOptions = {}): Promise<string> {
  const hl = await getHighlighter();
  const seen = new Map<string, number>();
  const offset = opts.headingOffset ?? 0;
  const files = new Set(opts.files ?? []);

  const marked = new Marked({
    gfm: true,
    async: false,
    renderer: {
      html({ text }: Tokens.HTML | Tokens.Tag) {
        return escapeHtml(text);
      },
      code({ text, lang }: Tokens.Code) {
        const l = (lang ?? "").split(/\s/)[0].toLowerCase();
        return `<div class="code-block">${highlight(hl, text, l === "sh" ? "bash" : l || "text")}</div>`;
      },
      heading({ tokens, depth }: Tokens.Heading) {
        const html = this.parser.parseInline(tokens);
        const base = slugify(html) || "section";
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        const id = n ? `${base}-${n}` : base;
        const level = Math.min(6, depth + offset);
        return `<h${level} id="${id}"><a class="anchor" href="#${id}">${html}</a></h${level}>\n`;
      },
      link({ href: rawHref, title, tokens }: Tokens.Link) {
        const text = this.parser.parseInline(tokens);
        const href = safeHref(rawHref);
        let target = href;
        const external = /^[a-z][a-z0-9+.-]*:/i.test(href);
        if (!external && !href.startsWith("#") && opts.skill) {
          const [p, hash] = href.split("#");
          const resolved = resolveRelative(opts.baseDir ?? "", p);
          if (files.has(resolved)) target = fileHref(opts.skill, resolved) + (hash ? `#${hash}` : "");
        } else if (!external && !href.startsWith("#") && !href.startsWith("/") && opts.linkBase) {
          target = `${opts.linkBase.replace(/\/$/, "")}/${href}`;
        }
        const safe = safeHref(target);
        const t = title ? ` title="${escapeHtml(title)}"` : "";
        const rel = /^https?:/i.test(safe) ? ` rel="noopener noreferrer"` : "";
        return `<a href="${escapeHtml(safe)}"${t}${rel}>${text}</a>`;
      },
      image({ href, text }: Tokens.Image) {
        // Remote images are not mirrored at build time; show their alt text as a link instead.
        return `<a href="${escapeHtml(safeHref(href))}" rel="noopener noreferrer">${escapeHtml(text || href)}</a>`;
      },
      table(token: Tokens.Table) {
        const head = token.header
          .map((c) => `<th${c.align ? ` style="text-align:${c.align}"` : ""}>${this.parser.parseInline(c.tokens)}</th>`)
          .join("");
        const rows = token.rows
          .map(
            (r) =>
              `<tr>${r
                .map((c) => `<td${c.align ? ` style="text-align:${c.align}"` : ""}>${this.parser.parseInline(c.tokens)}</td>`)
                .join("")}</tr>`,
          )
          .join("");
        return `<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
      },
    },
  });
  return marked.parse(src) as string;
}

/** Strips the Keep a Changelog preamble so the page starts at the newest release. */
export function trimChangelog(src: string): string {
  const i = src.search(/^## /m);
  return i === -1 ? src : src.slice(i);
}
