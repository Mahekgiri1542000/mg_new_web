import "server-only";
import { SITE } from "./seo";

/** Public on purpose: search engines compare it with the file of the same name in `public`. */
const KEY = "7f0776f7c202f9cc8ab710d10c06dfe7";
/** Tells Bing and other engines that use IndexNow about a new or changed page, so they do not have to find it. Google does not use it. */
export async function tellSearch(paths: string[]) {
  const host = new URL(SITE).host; if (!SITE.startsWith("https://") || process.env.NODE_ENV !== "production") return;
  await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key: KEY, urlList: paths.map((p) => SITE + p) }), signal: AbortSignal.timeout(8000) }).catch(() => { /* the next visit of the search engine finds it */ });
}
