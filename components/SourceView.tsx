import { createContext, useContext } from "react";

import { createHighlighter } from "shiki";
import { toHtml } from "hast-util-to-html";

import { getOriginPrivateDirectory } from "file-system-access";
import nodeAdapter from "file-system-access/lib/adapters/node.js";
import { Nodes } from "hast";

const highlighterPromise = createHighlighter({
  themes: ["github-light", "github-dark"],
  langs: ["cpp", "rust", "javascript", "typescript", "python"],
});

interface LineRange {
  start: number;
  end: number;
}

interface SourceResolvable {
  resolve(): Promise<string>;
}

interface HighlightingProps {
  source: SourceResolvable;
  language: string;
  lineRange: LineRange;
  theme: string;
}

const SourceViewContext = createContext({
  cacheDir: getOriginPrivateDirectory(
    nodeAdapter,
    ".cache/syntax-highlighting",
  ),
});

export async function SourceView(props: HighlightingProps) {
  const cacheDir = await useContext(SourceViewContext).cacheDir;

  const highlightedLines = await hightlightLinesCached(props, cacheDir);

  return <code dangerouslySetInnerHTML={{ __html: highlightedLines }} />;
}

async function hightlightLinesCached(
  opts: HighlightingProps,
  cacheDir: FileSystemDirectoryHandle,
) {
  const cacheKey = buildCacheKey(opts.source, opts.theme);

  const cached = await getCachedLines(opts.lineRange, cacheKey, cacheDir);
  if (cached) {
    return cached;
  }

  const lines = await highlightLines(
    await opts.source.resolve(),
    opts.language,
    opts.theme,
  );

  const textEncoder = new TextEncoder();
  const bytesIndex = [];
  let offset = 0;
  let encodedBytes = new Uint8Array();
  for (const line in lines) {
    const res = textEncoder.encodeInto(line, encodedBytes);
    offset += res.written;
    bytesIndex.push(offset);
  }

  await saveToCache(encodedBytes, bytesIndex, cacheKey, cacheDir);

  return lines.slice(opts.lineRange.start - 1, opts.lineRange.end).join("");
}

function buildCacheKey(source: SourceResolvable, theme: string): string {
  return `${source}+${theme}`;
}

async function getCachedLines(
  lineRange: LineRange,
  cacheKey: string,
  cacheDir: FileSystemDirectoryHandle,
): Promise<string | undefined> {
  let linesFileHandle;
  try {
    linesFileHandle = await cacheDir.getFileHandle(cacheKey);
  } catch (e) {
    if (e instanceof DOMException && e.name === "NotFoundError")
      return undefined;
    throw e;
  }

  const linesFile = await linesFileHandle.getFile();

  if (!lineRange) {
    return linesFile.text();
  }

  const indexFileHandle = await cacheDir.getFileHandle(cacheKey + ".idx");
  const indexFile = await indexFileHandle.getFile();
  const index: number[] = JSON.parse(await indexFile.text());

  const start = lineRange.start === 1 ? 0 : index[lineRange.start - 2];
  const end = index[lineRange.end - 1];

  return linesFile.slice(start, end).text();
}

async function highlightLines(
  content: string,
  lang: string,
  theme: string,
): Promise<string[]> {
  const highlighter = await highlighterPromise;

  const ast: any = highlighter.codeToHast(content, {
    lang: lang,
    theme: theme,
  });

  const highlightedLines: Nodes[] = ast.children[0].children[0].children;

  return highlightedLines
    .filter((e) => !("text" in e) /* Skip newline nodes */)
    .map((e) => toHtml(e) + "\n");
}

async function saveToCache(
  lines: Uint8Array,
  index: number[],
  cacheKey: string,
  cacheDir: FileSystemDirectoryHandle,
) {
  await Promise.all([
    cacheDir
      .getFileHandle(cacheKey, { create: true })
      .then((handle) => handle.createWritable())
      .then((writableHandle) => writableHandle.getWriter())
      .then((writer) => writer.write(lines)),
    cacheDir
      .getFileHandle(cacheKey + ".idx", {
        create: true,
      })
      .then((handle) => handle.createWritable())
      .then((writable) => writable.write(JSON.stringify(index))),
  ]);
}
