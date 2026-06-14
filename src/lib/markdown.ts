import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import rehypeShikiFromHighlighter from "@shikijs/rehype/core";
import { createHighlighter, type Highlighter } from "shiki";

/* Singleton Shiki highlighter (warm "vesper" dark theme suits the coffee look). */
let highlighterPromise: Promise<Highlighter> | null = null;
function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["vesper"],
      langs: [
        "java",
        "bash",
        "text",
        "json",
        "xml",
        "sql",
        "properties",
        "groovy",
        "kotlin",
        "diff",
      ],
    });
  }
  return highlighterPromise;
}

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/** Turn `> [!tip] …`, `> [!warn] …`, `> [!note] …`, `> [!ej 11] …` blockquotes
 *  into styled callout divs (the `[!type]` marker is stripped). */
function rehypeCallouts() {
  const walk = (node: HastNode) => {
    if (node.children) for (const c of node.children) walk(c);
    if (node.type !== "element" || node.tagName !== "blockquote") return;
    const firstP = node.children?.find(
      (c) => c.type === "element" && c.tagName === "p",
    );
    const firstText = firstP?.children?.[0];
    if (!firstText || firstText.type !== "text" || !firstText.value) return;
    const m = firstText.value.match(/^\[!(tip|warn|note|ej)(?:\s+(\d+))?\]\s*/i);
    if (!m) return;
    const kind = m[1].toLowerCase();
    firstText.value = firstText.value.slice(m[0].length);
    node.tagName = "div";
    node.properties = node.properties ?? {};
    node.properties.className = ["callout", `callout-${kind}`];
    if (m[2]) node.properties["data-ej"] = m[2];
  };
  return (tree: HastNode) => walk(tree);
}

const cache = new Map<string, string>();

export async function markdownToHtml(md: string): Promise<string> {
  if (!md?.trim()) return "";
  const cached = cache.get(md);
  if (cached !== undefined) return cached;

  const highlighter = await getHighlighter();
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeCallouts)
    .use(rehypeShikiFromHighlighter, highlighter, {
      theme: "vesper",
      fallbackLanguage: "text",
    })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(md);

  const html = String(file);
  cache.set(md, html);
  return html;
}
