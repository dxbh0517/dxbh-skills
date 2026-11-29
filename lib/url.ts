const ALLOWED_SCHEMES = new Set(["http", "https", "mailto"]);

const NAMED_ENTITIES: Record<string, string> = { colon: ":", tab: "\t", newline: "\n", amp: "&", lpar: "(", rpar: ")", sol: "/" };

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);?/gi, (m, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? m;
  });
}

/**
 * Makes an href from untrusted content safe to put in an attribute. ASCII control
 * characters and whitespace are stripped (browsers ignore them inside a scheme, so
 * `java\tscript:` still runs), HTML entities are decoded, and then only relative
 * paths, `#fragment`, `/path`, and the http, https and mailto schemes pass. Anything
 * else becomes `#`. The result still needs HTML attribute escaping.
 */
export function safeHref(href: string): string {
  const strip = (s: string) => s.replace(/[\u0000- \u007f-\u009f]/g, "");
  const cleaned = strip(href);
  for (const candidate of [cleaned, strip(decodeEntities(cleaned))]) {
    const scheme = /^([^/?#]*?):/.exec(candidate)?.[1];
    if (scheme !== undefined && !ALLOWED_SCHEMES.has(scheme.toLowerCase())) return "#";
  }
  return cleaned;
}
