/** Text helpers that are safe to use in the browser. */
export const slugify = (s: string, nested = false) =>
  s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(nested ? /[^a-z0-9/]+/g : /[^a-z0-9]+/g, "-").replace(/-*\/-*/g, "/").replace(/\/+/g, "/").replace(/^[-/]+|[-/]+$/g, "").slice(0, 120);

export const plain = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
