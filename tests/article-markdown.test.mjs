import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ARTICLE_ALLOWED_ELEMENTS,
  sanitizeArticleUrl,
} from "../src/lib/article-markdown.ts";
import { loadTsx } from "./helpers/load-tsx.mjs";

const PUBLIC_RENDERER_BEFORE_SHA256 = "fe16824361db18b9d9cf3621784ddcf17f04638e0450540390d6e69a2983cc1b";
const PUBLIC_MARKDOWN_FIXTURE = `## Main section

Paragraph with **bold** and *italic* and [internal](/articles/test) and [Amazon](https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20) and [DOI](https://doi.org/10.1111/jocd.15748).

### Subsection

- First
- Second

1. One
2. Two

| Feature | Details |
| --- | --- |
| Brand | Arencia |
| Link | [Example](https://example.com/a?b=1) |

> Quoted **text**.

<script>alert("x")</script>
<img src=x onerror="alert(1)">
[bad](javascript:alert(1))
`;

function render(markdown) {
  return renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        skipHtml: true,
        allowedElements: ARTICLE_ALLOWED_ELEMENTS,
        urlTransform: sanitizeArticleUrl,
      },
      markdown
    )
  );
}

function renderShared(markdown) {
  const { default: ArticleMarkdown } = loadTsx("src/components/ArticleMarkdown.tsx");
  return renderToStaticMarkup(React.createElement(ArticleMarkdown, null, markdown));
}

test("renders H2 and H3 headings as real heading elements", () => {
  const html = render("## Main section\n\n### Subsection\n\nBody text.");
  assert.match(html, /<h2>Main section<\/h2>/);
  assert.match(html, /<h3>Subsection<\/h3>/);
  assert.match(html, /<p>Body text\.<\/p>/);
});

test("renders bullet and numbered lists as list elements", () => {
  const bullets = render("- First\n- Second");
  assert.match(bullets, /<ul>/);
  assert.match(bullets, /<li>First<\/li>/);
  assert.match(bullets, /<li>Second<\/li>/);

  const numbers = render("1. Cleanse\n2. Apply serum");
  assert.match(numbers, /<ol>/);
  assert.match(numbers, /<li>Cleanse<\/li>/);
  assert.match(numbers, /<li>Apply serum<\/li>/);
});

test("renders GFM tables with header and body cells", () => {
  const html = render("| Feature | Details |\n| --- | --- |\n| Brand | Arencia |");
  assert.match(html, /<table>/);
  assert.match(html, /<thead>/);
  assert.match(html, /<th>Feature<\/th>/);
  assert.match(html, /<th>Details<\/th>/);
  assert.match(html, /<td>Brand<\/td>/);
  assert.match(html, /<td>Arencia<\/td>/);
});

test("table header cells expose scope=col for accessibility", () => {
  const { ArticleTableHeader } = loadTsx("src/components/ArticleTable.tsx");
  const html = renderToStaticMarkup(React.createElement(ArticleTableHeader, null, "Feature"));
  assert.match(html, /<th scope="col"/);
  assert.match(html, />Feature<\/th>/);
});

test("renders Markdown links with exact safe href values", () => {
  const internal = "https://beautynestkorea.vercel.app/product/arencia-vitamin-c-booster-shot";
  const amazon = "https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20";
  const html = render(`[View product](${internal})\n\n[Check Amazon](${amazon})`);

  assert.ok(html.includes(`href="${internal}"`));
  assert.ok(html.includes(`href="${amazon}"`));
  assert.match(html, />View product<\/a>/);
  assert.match(html, />Check Amazon<\/a>/);
});

test("renders bold and italic text", () => {
  const html = render("**bold text** and *italic text*");
  assert.match(html, /<strong>bold text<\/strong>/);
  assert.match(html, /<em>italic text<\/em>/);
});

test("omits raw HTML including scripts and event handlers", () => {
  const html = render(
    'Safe text\n\n<script>alert("xss")</script>\n\n<img src=x onerror="alert(1)">\n\n<iframe src="https://evil.example"></iframe>'
  );
  assert.match(html, /<p>Safe text<\/p>/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /<img/i);
  assert.doesNotMatch(html, /<iframe/i);
  assert.doesNotMatch(html, /onerror/i);
  assert.doesNotMatch(html, /alert/);
});

test("rejects unsafe link URLs and drops their href", () => {
  const unsafe = [
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "//evil.example/path",
    "\\\\evil.example\\path",
    "java\nscript:alert(1)",
  ];

  for (const url of unsafe) {
    assert.equal(sanitizeArticleUrl(url), "", `expected unsafe URL rejected: ${url}`);
  }

  const html = render(
    "[js](javascript:alert%281%29)\n\n[data](data:text/html,hello)\n\n[protocol](//evil.example/x)"
  );
  assert.doesNotMatch(html, /javascript:/i);
  assert.doesNotMatch(html, /data:text\/html/i);
  assert.doesNotMatch(html, /evil\.example/i);
});

test("allows safe protocols, relative paths, fragments, and mailto", () => {
  const safe = [
    ["https://example.com/a?b=1", "https://example.com/a?b=1"],
    ["http://example.com", "http://example.com"],
    ["mailto:hello@example.com", "mailto:hello@example.com"],
    ["/product/arencia-vitamin-c-booster-shot", "/product/arencia-vitamin-c-booster-shot"],
    ["#scientific-references", "#scientific-references"],
    ["./relative/path", "./relative/path"],
  ];
  for (const [input, expected] of safe) {
    assert.equal(sanitizeArticleUrl(input), expected);
  }
  assert.equal(sanitizeArticleUrl(""), "");
});

test("shared ArticleMarkdown renders headings, lists, tables, formatting, and exact safe links", () => {
  const html = renderShared(PUBLIC_MARKDOWN_FIXTURE);

  assert.match(html, /<h2 class="font-serif-display scroll-mt-24 pt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">Main section<\/h2>/);
  assert.match(html, /<h3 class="font-serif-display scroll-mt-24 pt-2 text-lg font-bold tracking-tight text-ink sm:text-xl">Subsection<\/h3>/);
  assert.match(html, /<ul class="list-disc space-y-1 pl-6 marker:text-sage-500">/);
  assert.match(html, /<ol class="list-decimal space-y-1 pl-6 marker:font-semibold marker:text-sage-600">/);
  assert.match(html, /<table class="article-table /);
  assert.match(html, /<th scope="col"/);
  assert.match(html, /<strong class="font-semibold text-ink">bold<\/strong>/);
  assert.match(html, /<em class="italic">italic<\/em>/);
  assert.match(html, /<blockquote class=/);

  assert.ok(html.includes('href="/articles/test"'));
  assert.ok(html.includes('href="https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20" target="_blank" rel="nofollow sponsored noopener"'));
  assert.ok(html.includes('href="https://doi.org/10.1111/jocd.15748" target="_blank" rel="noopener"'));
  assert.ok(html.includes('href="https://example.com/a?b=1" target="_blank" rel="noopener"'));
});

test("shared ArticleMarkdown strips raw HTML and unsafe link schemes", () => {
  const html = renderShared(PUBLIC_MARKDOWN_FIXTURE);

  assert.doesNotMatch(html, /<script|<iframe|<img|onerror|javascript:/i);
  assert.doesNotMatch(html, />bad<\/a>/);
});

test("shared ArticleMarkdown output is byte-identical to the pre-extraction public renderer", () => {
  const html = renderShared(PUBLIC_MARKDOWN_FIXTURE);
  const hash = createHash("sha256").update(html).digest("hex");
  assert.equal(hash, PUBLIC_RENDERER_BEFORE_SHA256);
});

test("public article page uses shared ArticleMarkdown with unchanged body wrapper", () => {
  const pagePath = fileURLToPath(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url));
  const pageSource = readFileSync(pagePath, "utf8");

  assert.match(pageSource, /import ArticleMarkdown from "@\/components\/ArticleMarkdown";/);
  assert.ok(
    pageSource.includes(
      '<div id="article-body" className="prose-beauty mt-6 space-y-5 text-[1rem] leading-relaxed text-ink/90 sm:text-[1.05rem]">'
    )
  );
  assert.ok(pageSource.includes("<ArticleMarkdown>{article.content}</ArticleMarkdown>"));
  assert.doesNotMatch(pageSource, /from "react-markdown"|function BodyLink|ArticleTableHeader/);
});
