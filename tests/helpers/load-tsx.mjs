import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cache = new Map();

function LinkStub({ href, children, ...rest }) {
  return React.createElement(
    "a",
    { href: typeof href === "string" ? href : String(href), ...rest },
    children
  );
}

const EXTERNALS = {
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "react-markdown": ReactMarkdown,
  "remark-gfm": remarkGfm,
  "next/link": LinkStub,
};

function resolveSourceFile(specifier, fromFile) {
  let base;
  if (specifier.startsWith("@/")) {
    base = path.join(ROOT, "src", specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    base = path.resolve(path.dirname(fromFile), specifier);
  } else {
    return null;
  }

  const candidates = [
    base,
    `${base}.tsx`,
    `${base}.ts`,
    `${base}.js`,
    path.join(base, "index.tsx"),
    path.join(base, "index.ts"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  throw new Error(`Could not resolve ${specifier} from ${fromFile}`);
}

function loadFile(filePath) {
  if (cache.has(filePath)) return cache.get(filePath);

  const source = readFileSync(filePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    fileName: filePath,
  }).outputText;

  const mod = { exports: {} };
  const localRequire = (id) => {
    if (Object.prototype.hasOwnProperty.call(EXTERNALS, id)) return EXTERNALS[id];
    const resolved = resolveSourceFile(id, filePath);
    if (!resolved) throw new Error(`Unexpected external import ${id} from ${filePath}`);
    return loadFile(resolved);
  };

  new Function("require", "module", "exports", output)(localRequire, mod, mod.exports);
  cache.set(filePath, mod.exports);
  return mod.exports;
}

/** Load a repo-relative TS/TSX module in-process for unit tests without adding test dependencies. */
export function loadTsx(repoRelativePath) {
  return loadFile(path.join(ROOT, repoRelativePath));
}
