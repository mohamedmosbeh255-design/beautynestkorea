import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  ARTICLE_FILE_ACCEPT,
  MAX_ARTICLE_FILE_BYTES,
  decodeArticleFileBytes,
  isSupportedArticleFileName,
  readArticleFile,
} from "../src/lib/article-import.ts";
import { articleSchema } from "../src/lib/validations.ts";

const MARKDOWN_FIXTURE =
  "## Main section\r\n" +
  "\r\n" +
  "### Subsection\n" +
  "\n" +
  "Paragraph with **bold**, *italic*, café, 韓国, em—dash, $new$, and tabs\there.   \r\n" +
  "\r\n" +
  "- First\n" +
  "- Second\n" +
  "\n" +
  "1. Cleanse\n" +
  "2. Apply serum\n" +
  "\n" +
  "| Feature | Details |\r\n" +
  "| --- | --- |\r\n" +
  "| Brand | Arencia |\r\n" +
  "\n" +
  "[Internal](/articles/test) and [Amazon](https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20)\n" +
  "\n" +
  "```md\n" +
  "## not a live heading\n" +
  "```\n" +
  "\n" +
  "Trailing spaces   \n" +
  "Trailing newline\n";

function encode(text) {
  return new TextEncoder().encode(text);
}

function toArrayBuffer(bytes) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function fakeFile(name, bytes) {
  return {
    name,
    size: bytes.byteLength,
    async arrayBuffer() {
      return toArrayBuffer(bytes);
    },
  };
}

test("decodeArticleFileBytes preserves Markdown, CRLF/LF, whitespace, Unicode, and line endings exactly", () => {
  const bytes = encode(MARKDOWN_FIXTURE);
  const result = decodeArticleFileBytes(toArrayBuffer(bytes));

  assert.equal(result.removedBom, false);
  assert.equal(result.text, MARKDOWN_FIXTURE);
  assert.equal(result.text.includes("\r\n"), true);
  assert.equal(result.text.includes("\n"), true);
  assert.equal(
    createHash("sha256").update(Buffer.from(result.text, "utf8")).digest("hex"),
    createHash("sha256").update(Buffer.from(MARKDOWN_FIXTURE, "utf8")).digest("hex")
  );
});

test("readArticleFile returns exact UTF-8 text for supported extensions without MIME trust", async () => {
  const bytes = encode(MARKDOWN_FIXTURE);

  for (const name of ["article.md", "ARTICLE.MD", "guide.markdown", "article.txt"]) {
    const result = await readArticleFile(fakeFile(name, bytes));
    assert.equal(result.fileName, name);
    assert.equal(result.bytes, bytes.byteLength);
    assert.equal(result.text, MARKDOWN_FIXTURE);
    assert.equal(result.removedBom, false);
  }

  assert.equal(isSupportedArticleFileName("guide.MD"), true);
  assert.equal(isSupportedArticleFileName("guide.docx"), false);
  assert.ok(ARTICLE_FILE_ACCEPT.includes(".md"));
  assert.ok(ARTICLE_FILE_ACCEPT.includes(".txt"));
});

test("only a leading UTF-8 BOM is removed and reported without changing content", () => {
  const body = "## Heading\r\n\r\nBody text   \r\n";
  const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...encode(body)]);
  const result = decodeArticleFileBytes(bytes);

  assert.equal(result.removedBom, true);
  assert.equal(result.text, body);
  assert.equal(result.text.charCodeAt(0), "#".charCodeAt(0));
});

test("invalid UTF-8, UTF-16, binary NUL files, and empty files are rejected", () => {
  assert.throws(
    () => decodeArticleFileBytes(new Uint8Array([0x23, 0x23, 0x20, 0xff])),
    /not valid UTF-8/
  );
  assert.throws(
    () => decodeArticleFileBytes(new Uint8Array([0xff, 0xfe, 0x23, 0x00])),
    /UTF-16 files are not supported/
  );
  assert.throws(
    () => decodeArticleFileBytes(new Uint8Array([0xfe, 0xff, 0x00, 0x23])),
    /UTF-16 files are not supported/
  );
  assert.throws(
    () => decodeArticleFileBytes(new Uint8Array([0x23, 0x00, 0x23])),
    /appears to be binary/
  );
  assert.throws(() => decodeArticleFileBytes(new Uint8Array()), /empty/);
  assert.throws(
    () => decodeArticleFileBytes(new Uint8Array([0xef, 0xbb, 0xbf])),
    /empty/
  );
});

test("512 KiB boundary is accepted and one byte over is rejected without truncation", async () => {
  const atLimit = new Uint8Array(MAX_ARTICLE_FILE_BYTES);
  atLimit.fill(0x61); // "a"
  const decoded = decodeArticleFileBytes(atLimit);
  assert.equal(decoded.text.length, MAX_ARTICLE_FILE_BYTES);
  assert.equal(decoded.text[0], "a");
  assert.equal(decoded.text[decoded.text.length - 1], "a");

  const readAtLimit = await readArticleFile(fakeFile("at-limit.md", atLimit));
  assert.equal(readAtLimit.bytes, MAX_ARTICLE_FILE_BYTES);
  assert.equal(readAtLimit.text, decoded.text);

  const overLimit = new Uint8Array(MAX_ARTICLE_FILE_BYTES + 1);
  overLimit.fill(0x61);
  assert.throws(() => decodeArticleFileBytes(overLimit), /larger than 512 KiB/);

  let readCalled = false;
  await assert.rejects(
    () =>
      readArticleFile({
        name: "too-large.md",
        size: MAX_ARTICLE_FILE_BYTES + 1,
        async arrayBuffer() {
          readCalled = true;
          return new ArrayBuffer(0);
        },
      }),
    /larger than 512 KiB/
  );
  assert.equal(readCalled, false);
});

test("unsupported extensions and empty files are rejected before reading", async () => {
  await assert.rejects(
    () =>
      readArticleFile({
        name: "article.docx",
        size: 100,
        async arrayBuffer() {
          throw new Error("should not read unsupported file");
        },
      }),
    /\.md, \.markdown, or \.txt/
  );

  await assert.rejects(
    () =>
      readArticleFile({
        name: "empty.md",
        size: 0,
        async arrayBuffer() {
          throw new Error("should not read empty file");
        },
      }),
    /empty/
  );
});

test("content survives FormData and articleSchema validation without transformation", () => {
  const fd = new FormData();
  fd.set("content", MARKDOWN_FIXTURE);
  assert.equal(fd.get("content"), MARKDOWN_FIXTURE);

  const parsed = articleSchema.parse({
    title: "Exact Markdown preservation",
    slug: "exact-markdown-preservation",
    content: MARKDOWN_FIXTURE,
    excerpt: "",
    cover_image_url: "",
    category: "Guides",
    published_at: "",
    is_published: false,
    related_product_ids: [],
  });

  assert.equal(parsed.content, MARKDOWN_FIXTURE);
  assert.equal(
    createHash("sha256").update(parsed.content).digest("hex"),
    createHash("sha256").update(MARKDOWN_FIXTURE).digest("hex")
  );
});
