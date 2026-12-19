/**
 * Strict, browser-local Markdown file decoding for the Admin importer.
 *
 * No network, filesystem path access, or Markdown rewriting happens here:
 * valid UTF-8 text is returned exactly as decoded, preserving line endings,
 * whitespace, and every content character. Only an optional leading UTF-8
 * BOM (an encoding signature) is removed and reported to the caller.
 */

export const MAX_ARTICLE_FILE_BYTES = 512 * 1024;
export const ARTICLE_FILE_ACCEPT = ".md,.markdown,.txt,text/markdown,text/plain";

const SUPPORTED_FILE_NAME = /\.(md|markdown|txt)$/i;

export interface ArticleFileLike {
  name: string;
  size: number;
  arrayBuffer: () => Promise<ArrayBuffer>;
}

export interface DecodedArticleFileBytes {
  text: string;
  removedBom: boolean;
}

export interface ReadArticleFileResult extends DecodedArticleFileBytes {
  fileName: string;
  bytes: number;
}

export function isSupportedArticleFileName(fileName: string): boolean {
  return SUPPORTED_FILE_NAME.test(String(fileName ?? "").trim());
}

export function decodeArticleFileBytes(input: ArrayBuffer | Uint8Array): DecodedArticleFileBytes {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);

  if (bytes.byteLength === 0) {
    throw new Error("The selected file is empty. Choose a Markdown file with article content.");
  }
  if (bytes.byteLength > MAX_ARTICLE_FILE_BYTES) {
    throw new Error("The selected file is larger than 512 KiB. Split the article or use the content field.");
  }
  if (
    bytes.byteLength >= 2 &&
    ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff))
  ) {
    throw new Error("UTF-16 files are not supported. Re-save the file as UTF-8 and try again.");
  }
  if (bytes.includes(0)) {
    throw new Error("The selected file appears to be binary. Choose a UTF-8 .md, .markdown, or .txt text file.");
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new Error("The selected file is not valid UTF-8 text. Re-save it as UTF-8 and try again.");
  }

  let removedBom = false;
  if (text.startsWith("\uFEFF")) {
    text = text.slice(1);
    removedBom = true;
  }
  if (text.length === 0) {
    throw new Error("The selected file is empty. Choose a Markdown file with article content.");
  }

  return { text, removedBom };
}

export async function readArticleFile(file: ArticleFileLike): Promise<ReadArticleFileResult> {
  const fileName = String(file.name ?? "");

  if (!isSupportedArticleFileName(fileName)) {
    throw new Error("Choose a .md, .markdown, or .txt file.");
  }
  if (!Number.isFinite(file.size) || file.size < 0) {
    throw new Error("The selected file size could not be read.");
  }
  if (file.size === 0) {
    throw new Error("The selected file is empty. Choose a Markdown file with article content.");
  }
  if (file.size > MAX_ARTICLE_FILE_BYTES) {
    throw new Error("The selected file is larger than 512 KiB. Split the article or use the content field.");
  }

  const buffer = await file.arrayBuffer();
  const decoded = decodeArticleFileBytes(buffer);

  return {
    fileName,
    bytes: buffer.byteLength,
    text: decoded.text,
    removedBom: decoded.removedBom,
  };
}
