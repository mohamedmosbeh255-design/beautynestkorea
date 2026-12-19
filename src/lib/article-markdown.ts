/**
 * Safe Markdown rendering policy for DB-backed article bodies.
 *
 * Keep this module dependency-free so the policy can be unit-tested directly.
 */

/**
 * Markdown/GFM element names allowed in article bodies. Raw HTML is skipped
 * by the renderer (`skipHtml`), and any node outside this list is dropped
 * before it reaches the DOM.
 */
export const ARTICLE_ALLOWED_ELEMENTS: string[] = [
  "h2",
  "h3",
  "p",
  "ul",
  "ol",
  "li",
  "strong",
  "em",
  "a",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "br",
  "hr",
  "code",
  "pre",
  "del",
];

const SAFE_PROTOCOL = /^(https?:|mailto:)/i;
const ANY_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

/**
 * Return the exact URL when it is safe to use as an article link target,
 * otherwise return an empty string so the renderer drops the href.
 *
 * Allowed: http(s), mailto, root-relative `/...`, fragments `#...`, and
 * relative paths. Rejected: protocol-relative `//...`, backslashes, control
 * characters, and every other scheme (javascript:, data:, vbscript:, file:…).
 */
export function sanitizeArticleUrl(value: string): string {
  const url = String(value ?? "").trim();
  if (!url) return "";
  if (CONTROL_CHARS.test(url) || url.includes("\\")) return "";
  if (url.startsWith("//")) return "";
  if (url.startsWith("/") || url.startsWith("#")) return url;

  if (ANY_SCHEME.test(url)) {
    if (!SAFE_PROTOCOL.test(url)) return "";
    try {
      const parsed = new URL(url);
      if (
        parsed.protocol === "http:" ||
        parsed.protocol === "https:" ||
        parsed.protocol === "mailto:"
      ) {
        return url;
      }
    } catch {
      return "";
    }
    return "";
  }

  return url;
}
