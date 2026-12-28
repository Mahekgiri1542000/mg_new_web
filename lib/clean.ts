import sanitizeHtml from "sanitize-html";
import { BLOCKS, type Block, type Field } from "./schema";

/** Allows site paths, anchors, web, mail and phone links. Everything else, such as javascript:, becomes empty. */
export function safeUrl(v: unknown): string {
  const s = String(v ?? "").trim().replace(/[\u0000-\u001f\s]+/g, "");
  if (!s) return "";
  if (/^\/(?![\/\\])/.test(s) || s.startsWith("#")) return s.slice(0, 1000);
  // People often type "example.com" or an email address. Complete it instead of dropping it.
  if (/^[^\s@:/]+@[^\s@:/]+\.[a-z]{2,}$/i.test(s)) return `mailto:${s}`.slice(0, 1000);
  if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#]|$)/i.test(s)) return `https://${s}`.slice(0, 1000);
  try {
    const u = new URL(s);
    return ["https:", "http:", "mailto:", "tel:"].includes(u.protocol) ? s.slice(0, 1000) : "";
  } catch {
    return "";
  }
}

export const safeHtml = (v: unknown) =>
  sanitizeHtml(String(v ?? "").slice(0, 200_000), {
    allowedTags: ["p", "h2", "h3", "h4", "ul", "ol", "li", "a", "strong", "em", "s", "u", "code", "pre", "blockquote", "br", "hr", "img", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height", "loading"], th: ["scope"], ul: [{ name: "data-type", values: ["taskList"] }], li: [{ name: "data-type", values: ["taskItem"] }] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2",
      a: (tag, at) => ({ tagName: tag, attribs: { ...(at.href ? { href: at.href } : {}), ...(at.target === "_blank" ? { target: "_blank", rel: "noopener" } : {}) } }),
      img: (tag, at) => ({ tagName: tag, attribs: { ...at, loading: "lazy" } }),
    },
  }).replace(/<p>\s*<\/p>/g, "");

const str = (v: unknown, max: number) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, max) : "");

/** Keeps only the fields the schema knows, each in its right shape. */
export function cleanFields(fields: Field[], raw: any): Record<string, any> {
  const out: Record<string, any> = {};
  for (const f of fields) {
    const v = raw?.[f.key];
    if (f.kind === "rich") out[f.key] = safeHtml(v);
    else if (f.kind === "url") out[f.key] = safeUrl(v);
    else if (f.kind === "image") { const s = safeUrl(v); out[f.key] = s.startsWith("/") ? s : ""; }
    else if (f.kind === "toggle") out[f.key] = v === true;
    else if (f.kind === "lines") out[f.key] = (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((x: unknown) => str(x, 3000).trim()).filter(Boolean).slice(0, 100);
    else if (f.kind === "select") { const ok = (f.options ?? []).map((o) => (typeof o === "string" ? o : o[0])); out[f.key] = ok.includes(v) ? v : ok[0] ?? ""; }
    else if (f.kind === "list") out[f.key] = (Array.isArray(v) ? v : []).slice(0, 80).map((x: any) => cleanFields(f.fields ?? [], x));
    else if (f.kind === "topic" || f.kind === "form") out[f.key] = str(v, 120).replace(/[^a-z0-9-]/g, "");
    else out[f.key] = str(v, f.kind === "area" ? 6000 : 500).trim();
  }
  return out;
}

export function cleanBlocks(raw: any): Block[] {
  return (Array.isArray(raw) ? raw : []).slice(0, 60).filter((b) => b && BLOCKS[b.type]).map((b) => ({
    id: str(b.id, 40).replace(/[^\w-]/g, "") || Math.random().toString(36).slice(2, 10),
    type: b.type,
    hidden: b.hidden === true,
    anchor: str(b.anchor, 40).toLowerCase().replace(/[^\w-]/g, ""),
    ...cleanFields(BLOCKS[b.type].fields, b),
  }));
}

export { plain, slugify } from "./clean-text";
