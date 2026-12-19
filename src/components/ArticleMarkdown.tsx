import Link from "next/link";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { isAffiliateDomainLink } from "@/lib/affiliates";
import { ARTICLE_ALLOWED_ELEMENTS, sanitizeArticleUrl } from "@/lib/article-markdown";
import ArticleTable, {
  ArticleTableCell,
  ArticleTableHead,
  ArticleTableHeader,
} from "@/components/ArticleTable";

// In-body links: internal links stay plain (dofollow, pass equity);
// external links open in a new tab; affiliate domains carry
// rel="nofollow sponsored noopener" per site policy (outbound only).
function BodyLink({ href, children }: { href?: string; children?: ReactNode }) {
  const url = sanitizeArticleUrl(href ?? "");
  if (!url) return <>{children}</>;
  const cls =
    "font-medium text-sage-700 underline decoration-sage-300 underline-offset-2 transition hover:text-sage-600 hover:decoration-sage-500";
  if (url.startsWith("/") || url.startsWith("#")) {
    return (
      <Link href={url} className={cls}>
        {children}
      </Link>
    );
  }
  if (isAffiliateDomainLink(url)) {
    return (
      <a href={url} target="_blank" rel="nofollow sponsored noopener" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener" className={cls}>
      {children}
    </a>
  );
}

/**
 * Shared article-body Markdown renderer used by both the public article page
 * and the Admin live preview, so markup, allowlists, and URL safety always
 * match. Raw HTML is skipped and only ARTICLE_ALLOWED_ELEMENTS can render.
 */
export default function ArticleMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      skipHtml
      allowedElements={ARTICLE_ALLOWED_ELEMENTS}
      urlTransform={sanitizeArticleUrl}
      components={{
        a: BodyLink,
        table: ArticleTable,
        thead: ArticleTableHead,
        th: ArticleTableHeader,
        td: ArticleTableCell,
        h2: ({ children }) => (
          <h2 className="font-serif-display scroll-mt-24 pt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="font-serif-display scroll-mt-24 pt-2 text-lg font-bold tracking-tight text-ink sm:text-xl">
            {children}
          </h3>
        ),
        p: ({ children }) => <p className="text-ink-soft">{children}</p>,
        ul: ({ children }) => (
          <ul className="list-disc space-y-1 pl-6 marker:text-sage-500">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal space-y-1 pl-6 marker:font-semibold marker:text-sage-600">
            {children}
          </ol>
        ),
        li: ({ children }) => <li className="pl-1 text-ink-soft">{children}</li>,
        strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        blockquote: ({ children }) => (
          <blockquote className="rounded-r-2xl border-l-4 border-sage-300 bg-sage-50 px-4 py-4 text-[0.9rem] leading-relaxed text-sage-900 sm:px-5 sm:text-[0.95rem] [&>p]:my-2">
            {children}
          </blockquote>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
