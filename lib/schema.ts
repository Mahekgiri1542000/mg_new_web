/** One description of every content type and section. The admin builds its forms from this, and saving validates against it. */
export type Field = {
  key: string;
  label: string;
  kind: "form" | "topic" | "text" | "area" | "rich" | "url" | "image" | "select" | "toggle" | "lines" | "list";
  help?: string;
  options?: readonly (string | readonly [string, string])[];
  fields?: Field[];
  itemLabel?: string;
};
export type Block = { id: string; type: string; hidden?: boolean; [k: string]: any };

const t = (key: string, label: string, help?: string): Field => ({ key, label, kind: "text", help });
const a = (key: string, label: string, help?: string): Field => ({ key, label, kind: "area", help });
const u = (key: string, label: string, help?: string): Field => ({ key, label, kind: "url", help });
const rich = (key: string, label: string, help?: string): Field => ({ key, label, kind: "rich", help });
const img = (key: string, label: string, help?: string): Field => ({ key, label, kind: "image", help });
const lines = (key: string, label: string, help = "One per line."): Field => ({ key, label, kind: "lines", help });
const sel = (key: string, label: string, options: Field["options"], help?: string): Field => ({ key, label, kind: "select", options, help });
const tog = (key: string, label: string, help?: string): Field => ({ key, label, kind: "toggle", help });
const list = (key: string, label: string, itemLabel: string, fields: Field[], help?: string): Field => ({ key, label, kind: "list", itemLabel, fields, help });

export const ART = [["blocks", "Blocks"], ["code", "Code window"], ["seo", "Magnifier"], ["plug", "Plug"], ["braces", "Braces"], ["ai", "AI star"], ["cursor", "Cursor"], ["mega", "Megaphone"], ["bolt", "Bolt"]] as const;
export const CATS = ["Business", "Cars and travel", "Home and property", "Health and care", "Education"] as const;
export const KINDS: [string, string][] = [["Custom theme / plugin", "blocks"], ["Figma / PSD → WordPress", "bolt"], ["Elementor / Divi build", "cursor"], ["Custom CMS", "braces"], ["SaaS-based solution", "code"], ["AI-based solution", "ai"], ["SEO & site speed", "seo"], ["Google Ads / Meta Ads", "mega"], ["GHL automation / integrations", "plug"], ["Ongoing maintenance", "bolt"]];
export const BRIEF_KINDS: [string, string][] = [["Custom theme", "blocks"], ["Plugin / integration", "plug"], ["Figma / PSD → WordPress", "bolt"], ["Elementor / Divi", "cursor"], ["Custom CMS", "braces"], ["SaaS-based solution", "code"], ["AI-based solution", "ai"], ["Performance", "bolt"], ["Technical SEO", "seo"], ["AEO / GEO", "seo"], ["GoHighLevel", "plug"], ["Google Ads", "mega"], ["Meta Ads", "mega"], ["Maintenance", "bolt"], ["Something else", ""]];

const art = sel("art", "Picture", ART);
const invert = tog("inv", "Swap colours", "White section on the dark theme, black on the light theme.");
const buttons = list("buttons", "Buttons", "Button", [t("label", "Text"), u("href", "Link")], "The first one is filled, the rest are outlined.");
const faqItems = list("items", "Questions", "Question", [t("q", "Question"), a("a", "Answer", "Answer in the first sentence. 40 to 60 words works best for AI answers."), art]);

export const BLOCKS: Record<string, { name: string; group: string; note: string; fields: Field[] }> = {
  pageHero: { name: "Page title", group: "Start of page", note: "Big heading, intro and buttons.", fields: [t("title", "Heading"), a("intro", "Intro"), buttons] },
  homeHero: { name: "Home hero", group: "Start of page", note: "Rolling words and the pieces you can throw.", fields: [t("before", "First words"), lines("words", "Rolling words", "Exactly 7, one per line. They match WordPress, AI, SEO, GHL, CMS, SaaS and Ads."), t("line2", "Second line"), t("line3", "Third line"), a("intro", "Intro"), a("note", "Small note"), buttons] },
  editorDemo: { name: "Editor demo", group: "Start of page", note: "Visitors edit a section and see the code.", fields: [lines("title", "Heading", "One line per row."), a("intro", "Intro"), buttons, t("left", "Left title"), t("right", "Right title"), t("codeTitle", "Code title"), a("codeText", "Code text"), t("h", "Example heading"), t("t", "Example text"), t("b", "Example button")] },
  brief: { name: "Brief form", group: "Start of page", note: "Contact heading and the full enquiry form.", fields: [t("title", "Heading"), a("intro", "Intro"), t("status", "Status", "For example: Taking new projects")] },
  siteStrip: { name: "Moving site names", group: "Work", note: "Pulled from Work.", fields: [] },
  workTiles: { name: "Work tiles with filter", group: "Work", note: "Pulled from Work.", fields: [t("title", "Heading"), t("button", "Button text"), tog("showAll", "Show every site", "Off shows the first five, like the home page."), invert] },
  clients: { name: "Client types", group: "Work", note: "Pulled from Work items that have a client type.", fields: [t("title", "Heading"), a("intro", "Intro"), invert] },
  servicesShelf: { name: "Services shelf", group: "Services", note: "Pulled from Services.", fields: [t("title", "Heading"), a("intro", "Intro")] },
  serviceGrid: { name: "Services grid", group: "Services", note: "All services as cards.", fields: [t("title", "Heading"), a("intro", "Intro"), invert] },
  locationLinks: { name: "Places and services", group: "Services", note: "Every service in every country, with live local time.", fields: [t("title", "Heading"), a("intro", "Intro"), invert] },
  blogIndex: { name: "Blog with search", group: "Start of page", note: "Heading, search, featured guide and topic filters.", fields: [t("title", "Heading"), a("intro", "Intro"), t("hint", "Search hint")] },
  topicList: { name: "Blog topics", group: "Blog", note: "Every topic with its number of guides.", fields: [t("title", "Heading"), a("intro", "Intro"), invert] },
  postList: { name: "Blog posts", group: "Blog", note: "Latest published posts.", fields: [t("title", "Heading"), a("intro", "Intro"), sel("limit", "How many", [["3", "3"], ["6", "6"], ["0", "All"]]), invert] },
  richText: { name: "Text", group: "Content", note: "Headings, paragraphs, lists, links and pictures.", fields: [t("title", "Heading"), rich("html", "Text"), invert] },
  mediaText: { name: "Text with picture", group: "Content", note: "Text on one side, picture on the other.", fields: [t("title", "Heading"), rich("html", "Text"), img("image", "Picture"), t("alt", "Picture description"), sel("side", "Picture side", [["right", "Right"], ["left", "Left"]]), buttons, invert] },
  answer: { name: "Question and direct answer", group: "Content", note: "Made for AI answers and featured snippets.", fields: [t("title", "Question"), a("answer", "Direct answer", "40 to 60 words that stand on their own."), rich("html", "More detail"), list("facts", "Facts", "Fact", [t("k", "Label"), t("v", "Value"), u("href", "Link, optional")]), invert] },
  bigText: { name: "Large statement", group: "Content", note: "Oversized heading and text.", fields: [t("title", "Heading"), rich("html", "Text"), invert] },
  stats: { name: "Large statement with numbers", group: "Content", note: "Four numbers in a row.", fields: [t("title", "Heading"), a("intro", "Intro"), list("items", "Numbers", "Number", [t("n", "Number"), t("k", "Code label"), t("text", "Text")]), invert] },
  steps: { name: "Steps", group: "Content", note: "Numbered process.", fields: [t("title", "Heading"), a("intro", "Intro"), list("items", "Steps", "Step", [t("h", "Title"), t("code", "Code line"), a("text", "Text")]), invert] },
  features: { name: "Columns", group: "Content", note: "Up to four short text columns per row.", fields: [t("title", "Heading"), a("intro", "Intro"), list("items", "Columns", "Column", [t("h", "Title"), a("text", "Text")]), invert] },
  stack: { name: "Tool list", group: "Content", note: "Grouped skills or tools.", fields: [t("title", "Heading"), list("groups", "Groups", "Group", [t("h", "Title"), lines("items", "Items")]), invert] },
  faq: { name: "Questions and answers", group: "Content", note: "Adds FAQ data for search engines and AI.", fields: [t("title", "Heading"), a("intro", "Intro"), faqItems, tog("ask", "Show the ‘your own question’ box", "Needs the contact ticket on the same page."), invert] },
  plugin: { name: "Plugin promo", group: "About you", note: "MG True Backup, with the backup picker.", fields: [t("title", "Heading"), a("text", "Text"), buttons, img("image", "Banner"), t("alt", "Banner description"), t("pickTitle", "Picker title"), list("items", "Features", "Feature", [t("h", "Title"), a("text", "Text")])] },
  career: { name: "Career timeline", group: "About you", note: "Jobs and study on one timeline.", fields: [t("title", "Heading"), a("intro", "Intro"), list("jobs", "Entries", "Entry", [t("h", "Company or degree"), t("role", "Role or place"), t("from", "Start", "Like 2024-03"), t("to", "End", "Like 2024-03. Leave empty for now."), t("short", "Large date", "Like 2024–now"), t("when", "Dates in words"), lines("notes", "What you did"), tog("study", "This is study")]), invert] },
  versions: { name: "Versions", group: "About you", note: "Career as software releases.", fields: [t("title", "Heading"), a("intro", "Intro"), list("items", "Versions", "Version", [t("v", "Version"), t("when", "When"), t("role", "Role"), t("org", "Place"), t("span", "Dates"), art, lines("notes", "Notes")]), t("next", "Last step text"), invert] },
  habits: { name: "How I work", group: "About you", note: "Up to four habits with drawings.", fields: [t("title", "Heading"), a("intro", "Intro"), list("items", "Habits", "Habit", [t("h", "Title"), a("text", "Text"), sel("draw", "Drawing", [["spec", "Spacing"], ["review", "Code review"], ["motion", "Animation"], ["names", "Field names"]])]), invert] },
  ticket: { name: "Contact ticket", group: "Contact", note: "Short form with the live ticket.", fields: [t("title", "Heading"), a("intro", "Intro")] },
  form: { name: "Form", group: "Contact", note: "Any form you made under Forms.", fields: [t("title", "Heading"), a("intro", "Intro"), { key: "form", label: "Form", kind: "form", help: "Create and edit forms under ./forms." }, invert] },
  ways: { name: "Ways to reach me", group: "Contact", note: "Answer plus WhatsApp, email, phone and LinkedIn.", fields: [t("title", "Heading"), a("answer", "Direct answer"), rich("html", "More detail")] },
  zones: { name: "Time zones", group: "Contact", note: "Live working-hours chart.", fields: [t("title", "Heading"), a("intro", "Intro"), invert] },
  thread: { name: "What happens next", group: "Contact", note: "Conversation from message to kickoff.", fields: [t("title", "Heading"), a("intro", "Intro"), list("items", "Messages", "Message", [t("k", "When"), t("h", "Title"), a("text", "Text"), sel("who", "Who", [["y", "You"], ["i", "Me"], ["bo", "Both"]])]), invert] },
  cta: { name: "Call to action bar", group: "Contact", note: "One large link across the page.", fields: [t("text", "Text"), u("href", "Link")] },
};

const LANGS = [["", "Not a country page"], ["en-US", "United States (en-US)"], ["en-GB", "United Kingdom (en-GB)"], ["en-IN", "India (en-IN)"], ["en-CA", "Canada (en-CA)"], ["en-AU", "Australia (en-AU)"], ["en-AE", "UAE (en-AE)"], ["x-default", "Everyone else (x-default)"]] as const;
const geo = [sel("lang", "Country version", LANGS), t("group", "Version group", "Pages in the same group are linked as country versions of each other (hreflang). Example: wordpress")];

export type TypeKey = "page" | "post" | "topic" | "service" | "location" | "work";
export const TYPES: Record<TypeKey, { name: string; one: string; prefix: string; note: string; blocks: boolean; fields: Field[] }> = {
  page: { name: "Pages", one: "page", prefix: "", note: "Build any page from sections.", blocks: true, fields: geo },
  post: {
    name: "Blog", one: "post", prefix: "blog/", note: "Articles, newest first.", blocks: false,
    fields: [{ key: "topic", label: "Topic", kind: "topic" }, t("order", "Place in the topic", "1 for the guide people should read first."), t("word", "Cover word", "One short word, like ACF."), art, a("answer", "The short answer", "40 to 60 words. Shown at the top and used by AI answers."), rich("html", "Article", "Steps: start each numbered item with bold text. Note: use a quote. Code title: a bold line just above the code. Picture caption: an italic line just below the picture."), a("excerpt", "Short summary", "Used in lists and the feed."), t("share", "Share line", "Like: Know someone without a backup?"), t("help", "Help line", "Shown above the Ask for help button."), { ...faqItems, key: "faq", label: "Common questions" }],
  },
  topic: {
    name: "Blog topics", one: "topic", prefix: "blog/topic/", note: "Group guides and give them a reading order.", blocks: false,
    fields: [t("name", "Name"), a("tip", "One-line description"), a("answer", "Intro", "Shown under the heading."), art, t("helpTitle", "Services heading"), a("helpText", "Services text"), { ...faqItems, key: "faq", label: "Quick answers" }],
  },
  service: {
    name: "Services", one: "service", prefix: "services/", note: "Each has its own page and shows in the menu and the shelf.", blocks: true,
    fields: [t("name", "Short name", "Used in the menu and shelf."), t("tip", "Menu line"), t("code", "Code line"), a("text", "Shelf text"), art, sel("kind", "Form option", KINDS.map((k) => k[0])), a("answer", "Quick answer", "40 to 60 words, shown under the heading."), tog("slider", "Show the Figma slider on the shelf"), ...geo],
  },
  location: {
    name: "Locations", one: "location", prefix: "", note: "Country, city and local service pages.", blocks: true,
    fields: [t("place", "Place name", "Like Rajkot or the UK"), sel("level", "Kind", [["country", "Country"], ["city", "City"], ["service", "Service in a country or city"]]), t("country", "Country code", "Two letters, like IN"), t("service", "Service address", "For service pages, like wordpress-development"), a("answer", "Quick answer", "40 to 60 words, shown under the heading."), art, ...geo],
  },
  work: {
    name: "Work", one: "site", prefix: "work/", note: "Client sites and case studies.", blocks: false,
    fields: [t("host", "Site name"), u("url", "Live address"), a("what", "Description"), sel("cat", "Industry", CATS), t("client", "Client type", "Like Exotic car rental. Shows in the client list."), t("place", "Place"), img("image", "Screenshot"), t("alt", "Screenshot description"), t("clientName", "Client name"), t("role", "Role"), t("stack", "Stack"), lines("problem", "The problem", "One paragraph per line."), lines("steps", "The approach", "One step per line.")],
  },
};
export const isType = (x: string): x is TypeKey => x in TYPES;
export const pathOf = (type: string, slug: string) => (type === "page" && slug === "home" ? "/" : `/${TYPES[type as TypeKey]?.prefix ?? ""}${slug}/`);

export const SEO_FIELDS: Field[] = [
  t("title", "Search title", "Up to about 60 characters."),
  a("description", "Search description", "About 120 to 160 characters."),
  t("keyword", "Main search phrase", "Only used by the checks here."),
  img("image", "Share picture", "Leave empty to use an automatic one."),
  u("canonical", "Canonical address", "Leave empty unless this is a copy of another page."),
  tog("noindex", "Hide from search engines"),
  a("schema", "Extra schema (JSON-LD)", "Advanced. Added to the automatic schema."),
];

export function emptyOf(fields: Field[]): Record<string, any> {
  return Object.fromEntries(fields.map((f) => [f.key, f.kind === "list" || f.kind === "lines" ? [] : f.kind === "toggle" ? false : f.kind === "select" ? (typeof f.options?.[0] === "string" ? f.options[0] : f.options?.[0]?.[0] ?? "") : ""]));
}
