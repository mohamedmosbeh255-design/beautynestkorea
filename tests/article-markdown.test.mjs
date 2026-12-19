import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ts from "typescript";
import * as jsxRuntime from "react/jsx-runtime";
import {
  ARTICLE_ALLOWED_ELEMENTS,
  sanitizeArticleUrl,
} from "../src/lib/article-markdown.ts";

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

/** Load a minimal TSX component in-process for assertions without a JSX runtime in Node. */
function loadTsx(relativePath) {
  const file = fileURLToPath(new URL(relativePath, import.meta.url));
  const source = readFileSync(file, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const require = (id) => {
    if (id === "react/jsx-runtime") return jsxRuntime;
    if (id === "react") return React;
    throw new Error(`Unexpected import in test loader: ${id}`);
  };
  new Function("require", "module", "exports", output)(require, mod, mod.exports);
  return mod.exports;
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
  const { ArticleTableHeader } = loadTsx("../src/components/ArticleTable.tsx");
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
