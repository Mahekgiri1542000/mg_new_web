import type { Metadata } from "next";
import type { Item } from "./content";
import type { Settings } from "./settings";
import { plain } from "./clean";

export const SITE = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const abs = (p: string) => (p.startsWith("/") ? SITE + p : p);

export const descOf = (i: Item, s: Settings) =>
  i.seo.description || i.data.excerpt || i.data.answer?.slice(0, 158) || (i.type === "work" && i.data.what) || s.seo.description;

/** Country versions of one page. Every page in a group lists all the others, which is what Google requires. */
export function versions(i: Item, every: Item[]) {
  if (!i.data.lang || !i.data.group) return undefined;
  const set = every.filter((x) => x.data.group === i.data.group && x.data.lang && !x.seo.noindex);
  return set.length > 1 ? Object.fromEntries(set.map((x) => [x.data.lang, abs(x.path)])) : undefined;
}

export function metaFor(i: Item, every: Item[], s: Settings): Metadata {
  const title = i.seo.title || i.title + s.seo.titleEnd;
  const description = descOf(i, s);
  const url = i.seo.canonical || abs(i.path);
  const image = i.seo.image || `/og/${i.id}/`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: versions(i, every), types: { "application/rss+xml": abs("/feed.xml") } },
    robots: i.seo.noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      title, description, url, siteName: s.business.name, images: [{ url: abs(image), ...(i.seo.image ? {} : { width: 1200, height: 630 }), alt: i.title }],
      ...(i.type === "post"
        ? { type: "article", publishedTime: new Date(i.published_at ?? i.created_at).toISOString(), modifiedTime: new Date(i.updated_at).toISOString(), authors: [s.business.person] }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description, images: [abs(image)] },
  };
}

export function crumbs(i: Item, every: Item[]) {
  if (i.path === "/") return [];
  const out = [{ name: "Home", path: "/" }];
  const parts = i.path.split("/").filter(Boolean);
  parts.slice(0, -1).forEach((_, n) => {
    const path = `/${parts.slice(0, n + 1).join("/")}/`;
    const p = every.find((x) => x.path === path);
    if (p) out.push({ name: p.data.name || p.data.place?.replace(/^the /, "") || p.title, path });
  });
  const topic = i.type === "post" && every.find((x) => x.type === "topic" && x.slug === i.data.topic);
  if (topic) out.push({ name: topic.data.name, path: topic.path });
  out.push({ name: i.data.name || i.data.host || (i.data.level !== "service" && i.data.place?.replace(/^the /, "")) || i.title, path: i.path });
  return out;
}

/** Client websites, without the longer case studies. */
export const sitesOf = (every: Item[]) => every.filter((x) => x.type === "work" && !x.data.story);

/** Guides in a topic, in reading order. */
export const topicPosts = (slug: string, every: Item[]) => every.filter((x) => x.type === "post" && x.data.topic === slug).sort((a, b) => (Number(a.data.order) || 99) - (Number(b.data.order) || 99) || (b.published_at ?? 0) - (a.published_at ?? 0));

/** Services that often go together. */
const PAIR: Record<string, string[]> = { "ai-solutions": ["ai-agent-development", "n8n-automation", "ai-chatbot-development"], "ai-agent-development": ["n8n-automation", "ai-chatbot-development", "gohighlevel-automation"], "n8n-automation": ["ai-agent-development", "gohighlevel-automation", "custom-cms"], "ai-chatbot-development": ["ai-agent-development", "gohighlevel-automation", "shopify"], shopify: ["ai-solutions", "google-meta-ads", "seo"], "wordpress-development": ["figma-to-wordpress", "elementor-divi", "seo"], "figma-to-wordpress": ["wordpress-development", "elementor-divi", "shopify"], "elementor-divi": ["wordpress-development", "figma-to-wordpress", "seo"], "custom-cms": ["saas-development", "ai-solutions", "gohighlevel-automation"], "saas-development": ["custom-cms", "ai-solutions", "seo"], seo: ["aeo", "geo", "google-meta-ads"], aeo: ["geo", "seo", "wordpress-development"], geo: ["aeo", "seo", "ai-solutions"], "google-meta-ads": ["seo", "gohighlevel-automation", "shopify"], "gohighlevel-automation": ["ai-solutions", "n8n-automation", "google-meta-ads"] };
export const pairsOf = (slug: string, every: Item[]) => (PAIR[slug] ?? []).map((k) => every.find((x) => x.type === "service" && x.slug === k)).filter((x): x is Item => !!x);

/** Guides about a service: the ones that link to it first, then others on the same topics, then guides about services it goes with. */
export function guidesFor(slug: string, every: Item[], max = 3) {
  const posts = every.filter((x) => x.type === "post"), own = posts.filter((x) => String(x.data.html ?? "").includes(`/services/${slug}/`)), topics = new Set(own.map((x) => x.data.topic));
  const near = posts.filter((x) => !own.includes(x) && topics.has(x.data.topic)), next = posts.filter((x) => (PAIR[slug] ?? []).some((k) => String(x.data.html ?? "").includes(`/services/${k}/`)));
  return [...new Set([...own, ...near, ...next])].slice(0, max);
}

/** Websites from the same industry first, then others that have a picture. */
export const similarWork = (i: Item, every: Item[], max = 3) => { const l = sitesOf(every).filter((x) => x.id !== i.id && x.data.image); return [...l.filter((x) => x.data.cat === i.data.cat), ...l.filter((x) => x.data.cat !== i.data.cat)].slice(0, max); };

const drop = (o: any): any => {
  if (Array.isArray(o)) return o.map(drop).filter((x) => x !== undefined);
  if (o && typeof o === "object") {
    const e = Object.entries(o).map(([k, v]) => [k, drop(v)]).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length));
    return e.length ? Object.fromEntries(e) : undefined;
  }
  return o === null || o === "" ? undefined : o;
};

export const faqsOf = (i: Item): { q: string; a: string }[] =>
  [...(i.data.faq ?? []), ...(i.data.blocks ?? []).filter((b) => !b.hidden).flatMap((b) => (b.type === "faq" ? b.items : b.type === "answer" ? [{ q: b.title, a: b.answer }] : []))].filter((x: any) => x.q?.includes("?") && x.a);

export function schemaFor(i: Item, every: Item[], s: Settings) {
  const b = s.business, person = `${SITE}/#person`, org = `${SITE}/#business`, site = `${SITE}/#website`, url = abs(i.path), page = `${url}#webpage`;
  const hasStreet = !!b.street;
  const trail = crumbs(i, every), faq = faqsOf(i), g: any[] = [];
  g.push(
    { "@type": "WebSite", "@id": site, url: `${SITE}/`, name: b.name, alternateName: "Mahek Giri", inLanguage: "en", publisher: { "@id": org } },
    {
      "@type": "Person", "@id": person, name: b.person, alternateName: "Mahek Giri", jobTitle: b.role, url: `${SITE}/about/`, email: `mailto:${b.email}`, telephone: b.phone,
      sameAs: [b.linkedin, ...b.profiles], address: { "@type": "PostalAddress", addressLocality: b.city, addressRegion: b.region, addressCountry: b.country },
      knowsAbout: every.filter((x) => x.type === "service").map((x) => x.data.name), worksFor: { "@id": org },
    },
    {
      "@type": "ProfessionalService", "@id": org, name: b.name, description: b.about, url: `${SITE}/`, email: b.email, telephone: b.phone, founder: { "@id": person }, image: `${SITE}/art/bot.webp`, logo: { "@type": "ImageObject", "@id": `${SITE}/#logo`, url: `${SITE}/logo.png`, width: 512, height: 512 }, priceRange: b.priceRange,
      address: { "@type": "PostalAddress", streetAddress: b.street, addressLocality: b.city, addressRegion: b.region, postalCode: b.postcode, addressCountry: b.country },
      geo: hasStreet && b.lat && b.lng ? { "@type": "GeoCoordinates", latitude: b.lat, longitude: b.lng } : undefined, hasMap: b.mapUrl,
      openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: b.opens, closes: b.closes },
      areaServed: b.areas.map((name) => ({ "@type": "Place", name })), sameAs: [b.linkedin, ...b.profiles],
      hasOfferCatalog: { "@type": "OfferCatalog", name: "Services", itemListElement: every.filter((x) => x.type === "service").map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.data.name, url: abs(x.path) } })) },
    },
  );
  const pageType = i.type === "topic" ? "CollectionPage" : i.slug === "about" ? "ProfilePage" : i.slug === "contact" ? "ContactPage" : ["blog", "work", "services", "locations"].includes(i.slug) ? "CollectionPage" : "WebPage";
  g.push({
    "@type": pageType, "@id": page, url, name: i.seo.title || i.title, description: descOf(i, s), inLanguage: i.data.lang?.startsWith("en-") ? i.data.lang : "en", isPartOf: { "@id": site }, about: { "@id": pageType === "ProfilePage" ? person : org },
    mainEntity: pageType === "ProfilePage" ? { "@id": person } : undefined, datePublished: new Date(i.published_at ?? i.created_at).toISOString(), dateModified: new Date(i.updated_at).toISOString(),
    breadcrumb: trail.length ? { "@id": `${url}#breadcrumb` } : undefined, speakable: i.data.answer ? { "@type": "SpeakableSpecification", cssSelector: [".quick"] } : undefined,
  });
  if (trail.length) g.push({ "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, itemListElement: trail.map((c, n) => ({ "@type": "ListItem", position: n + 1, name: c.name, item: abs(c.path) })) });
  if (i.type === "service" || (i.type === "location" && i.data.level === "service")) {
    const base = every.find((x) => x.type === "service" && x.slug === i.data.service);
    g.push({ "@type": "Service", "@id": `${url}#service`, name: i.data.name || i.title, serviceType: base?.data.name || i.data.name, description: i.data.answer, url, provider: { "@id": org }, areaServed: i.type === "location" ? { "@type": i.data.country && i.slug.split("/").length < 3 ? "Country" : "Place", name: i.data.place } : b.areas.map((name) => ({ "@type": "Place", name })) });
  }
  if (i.type === "post") g.push({ "@type": "BlogPosting", "@id": `${url}#article`, headline: i.title, description: descOf(i, s), abstract: i.data.answer, image: abs(`/og/${i.id}/`), datePublished: new Date(i.published_at ?? i.created_at).toISOString(), dateModified: new Date(i.updated_at).toISOString(), author: { "@id": person }, publisher: { "@id": org }, mainEntityOfPage: { "@id": page }, articleSection: every.find((x) => x.type === "topic" && x.slug === i.data.topic)?.data.name, wordCount: plain(i.data.html ?? "").split(" ").length, inLanguage: "en" });
  if (i.type === "topic") g.push({ "@type": "ItemList", "@id": `${url}#guides`, name: i.data.name, itemListElement: topicPosts(i.slug, every).map((p, n) => ({ "@type": "ListItem", position: n + 1, name: p.title, url: abs(p.path) })) });
  if (i.type === "work") g.push({ "@type": "CreativeWork", "@id": `${url}#work`, name: i.data.story ? i.title : `${i.data.host}: website`, headline: i.title, description: i.data.what, url, image: i.data.image ? abs(i.data.image) : undefined, creator: { "@id": person }, genre: i.data.story ? (/gohighlevel/i.test(i.data.host ?? "") ? "Business automation" : "Web application") : "Website development", about: i.data.story ? undefined : { "@type": "WebSite", name: i.data.host, url: i.data.url } });
  if (faq.length) g.push({ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  if (i.seo.schema) try { const x = JSON.parse(i.seo.schema); g.push(...(Array.isArray(x) ? x : [x])); } catch { /* the editor reports invalid JSON before saving */ }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": drop(g) }).replace(/</g, "\\u003c");
}
