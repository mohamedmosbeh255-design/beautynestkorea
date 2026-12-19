"use client";

import { useLayoutEffect, type MouseEvent, type RefObject } from "react";
import ArticleMarkdown from "@/components/ArticleMarkdown";

export interface ArticleMarkdownCounts {
  h2: number;
  h3: number;
  tables: number;
  lists: number;
  links: number;
}

export const EMPTY_ARTICLE_MARKDOWN_COUNTS: ArticleMarkdownCounts = {
  h2: 0,
  h3: 0,
  tables: 0,
  lists: 0,
  links: 0,
};

/** Count rendered Markdown elements in the actual sanitized preview DOM. */
export function countArticlePreviewElements(root: ParentNode): ArticleMarkdownCounts {
  return {
    h2: root.querySelectorAll("h2").length,
    h3: root.querySelectorAll("h3").length,
    tables: root.querySelectorAll("table").length,
    lists: root.querySelectorAll("ul, ol").length,
    links: root.querySelectorAll("a[href]").length,
  };
}

/**
 * Warning copy for content that may have been flattened to plain text.
 * A warning requires explicit admin confirmation before saving.
 */
export function getArticleMarkdownWarnings(counts: ArticleMarkdownCounts): string[] {
  const warnings: string[] = [];
  const headings = counts.h2 + counts.h3;

  if (headings === 0 && counts.tables === 0 && counts.lists === 0) {
    warnings.push(
      "No rendered headings, tables, or lists were found. This may be flattened plain text — check the preview before saving."
    );
  } else if (headings === 0) {
    warnings.push(
      "No rendered H2 or H3 headings were found. Check that Markdown headings were not flattened."
    );
  }

  if (counts.links === 0) {
    warnings.push(
      "No rendered links were found. Check that Markdown links were not flattened or rejected as unsafe."
    );
  }

  return warnings;
}

/** A suspicious-content warning requires explicit confirmation for this exact content. */
export function isArticleContentConfirmedForSave(
  counts: ArticleMarkdownCounts,
  content: string,
  confirmedContent: string | null
): boolean {
  return getArticleMarkdownWarnings(counts).length === 0 || confirmedContent === content;
}

export default function ArticleMarkdownPreview({
  content,
  previewRef,
  onCountsChange,
}: {
  content: string;
  previewRef: RefObject<HTMLDivElement | null>;
  onCountsChange: (counts: ArticleMarkdownCounts) => void;
}) {
  useLayoutEffect(() => {
    const root = previewRef.current;
    onCountsChange(root ? countArticlePreviewElements(root) : EMPTY_ARTICLE_MARKDOWN_COUNTS);
  }, [content, onCountsChange, previewRef]);

  const handlePreviewClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest("a")) {
      event.preventDefault();
    }
  };

  return (
    <div
      ref={previewRef}
      onClick={handlePreviewClick}
      className="prose-beauty max-h-[32rem] overflow-y-auto rounded-2xl border border-sage-100 bg-white/70 px-4 py-4 sm:px-6"
      aria-label="Live article preview"
    >
      {content.length > 0 ? (
        <ArticleMarkdown>{content}</ArticleMarkdown>
      ) : (
        <p className="text-sm text-ink-soft">The article preview appears here as you type or import a file.</p>
      )}
    </div>
  );
}
