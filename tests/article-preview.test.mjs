import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTsx } from "./helpers/load-tsx.mjs";

const { default: ArticleMarkdown } = loadTsx("src/components/ArticleMarkdown.tsx");
const {
  default: ArticleMarkdownPreview,
  EMPTY_ARTICLE_MARKDOWN_COUNTS,
  countArticlePreviewElements,
  getArticleMarkdownWarnings,
  isArticleContentConfirmedForSave,
} = loadTsx("src/components/admin/ArticleMarkdownPreview.tsx");

const FIXTURE = `## Main section

Paragraph with **bold**, *italic*, [internal](/articles/test), [Amazon](https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20), and [DOI](https://doi.org/10.1111/jocd.15748).

### Subsection

- First
- Second

1. One
2. Two

| Feature | Details |
| --- | --- |
| Brand | Arencia |
| Link | [Example](https://example.com/a?b=1) |
`;

function renderPreview(content) {
  return renderToStaticMarkup(
    React.createElement(ArticleMarkdownPreview, {
      content,
      previewRef: { current: null },
      onCountsChange: () => {},
    })
  );
}

function fakePreviewRoot(html) {
  const countTag = (tag) =>
    (html.match(new RegExp(`<${tag}(?:\\s|>)`, "g")) || []).length;
  return {
    querySelectorAll(selector) {
      if (selector === "h2") return { length: countTag("h2") };
      if (selector === "h3") return { length: countTag("h3") };
      if (selector === "table") return { length: countTag("table") };
      if (selector === "ul, ol") return { length: countTag("ul") + countTag("ol") };
      if (selector === "a[href]") {
        return { length: (html.match(/<a\s[^>]*href=/g) || []).length };
      }
      throw new Error(`Unexpected selector in test: ${selector}`);
    },
  };
}

test("Admin preview body is byte-identical to the shared public article renderer", () => {
  const publicBodyHtml = renderToStaticMarkup(
    React.createElement(ArticleMarkdown, null, FIXTURE)
  );
  const previewHtml = renderPreview(FIXTURE);

  assert.ok(previewHtml.includes(publicBodyHtml));
  assert.match(previewHtml, /aria-label="Live article preview"/);
  assert.match(previewHtml, /class="prose-beauty /);
});

test("Admin preview applies the same sanitizer to scripts, embeds, handlers, and unsafe URLs", () => {
  const html = renderPreview(
    'Safe text\n\n<script>alert("x")</script>\n\n<iframe src="https://evil.example"></iframe>\n\n<img src=x onerror="alert(1)">\n\n[bad](javascript:alert(1))'
  );

  assert.match(html, />Safe text<\/p>/);
  assert.doesNotMatch(html, /<script|<iframe|<img|onerror|javascript:/i);
});

test("counts come from rendered preview elements", () => {
  const html = renderToStaticMarkup(React.createElement(ArticleMarkdown, null, FIXTURE));
  const counts = countArticlePreviewElements(fakePreviewRoot(html));

  assert.deepEqual(counts, {
    h2: 1,
    h3: 1,
    tables: 1,
    lists: 2,
    links: 4,
  });
  assert.deepEqual(EMPTY_ARTICLE_MARKDOWN_COUNTS, {
    h2: 0,
    h3: 0,
    tables: 0,
    lists: 0,
    links: 0,
  });
});

test("flattened or suspicious content produces clear warnings", () => {
  const formatted = { h2: 1, h3: 1, tables: 1, lists: 2, links: 4 };
  assert.deepEqual(getArticleMarkdownWarnings(formatted), []);

  const flattenedWarnings = getArticleMarkdownWarnings(EMPTY_ARTICLE_MARKDOWN_COUNTS);
  assert.equal(flattenedWarnings.length, 2);
  assert.match(flattenedWarnings[0], /may be flattened plain text/i);
  assert.match(flattenedWarnings[1], /No rendered links/i);

  const noHeadings = getArticleMarkdownWarnings({ h2: 0, h3: 0, tables: 1, lists: 0, links: 1 });
  assert.equal(noHeadings.length, 1);
  assert.match(noHeadings[0], /No rendered H2 or H3 headings/i);

  const noLinks = getArticleMarkdownWarnings({ h2: 1, h3: 0, tables: 0, lists: 0, links: 0 });
  assert.equal(noLinks.length, 1);
  assert.match(noLinks[0], /No rendered links/i);
});

test("suspicious content requires explicit confirmation for the exact content being saved", () => {
  const suspicious = { h2: 0, h3: 0, tables: 0, lists: 0, links: 0 };
  const formatted = { h2: 1, h3: 0, tables: 0, lists: 0, links: 1 };
  const content = "Plain text without markdown structure";

  assert.equal(isArticleContentConfirmedForSave(suspicious, content, null), false);
  assert.equal(isArticleContentConfirmedForSave(suspicious, content, "different content"), false);
  assert.equal(isArticleContentConfirmedForSave(suspicious, content, content), true);
  assert.equal(isArticleContentConfirmedForSave(formatted, "## Heading\n\n[x](https://example.com)", null), true);
});

test("Admin form wires exact file import, overwrite confirmation, preview, and save confirmation", () => {
  const formPath = fileURLToPath(new URL("../src/components/admin/ArticleForm.tsx", import.meta.url));
  const formSource = readFileSync(formPath, "utf8");

  assert.match(formSource, /readArticleFile/);
  assert.match(formSource, /type="file"/);
  assert.match(formSource, /window\.confirm/);
  assert.ok(formSource.includes('setValue("content", result.text, { shouldDirty: true, shouldValidate: true })'));
  assert.doesNotMatch(formSource, /result\.text\.(trim|replace|normalize)/);
  assert.match(formSource, /ArticleMarkdownPreview/);
  assert.match(formSource, /isArticleContentConfirmedForSave\(previewCounts, content, confirmedContent\)/);
  assert.match(formSource, /confirmedContent === contentValue/);
});
