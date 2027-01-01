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

export const ART = [["bot", "AI robot"], ["bag", "Shopping bag"], ["chat", "Chat bubble"], ["blocks", "Blocks"], ["braces", "Braces"], ["code", "Code window"], ["cursor", "Cursor"], ["seo", "Magnifier"], ["mega", "Megaphone"], ["plug", "Plug"], ["bolt", "Bolt"], ["ai", "AI star"]] as const;
export const CATS = ["Business", "Cars and travel", "Home and property", "Health and care", "Education"] as const;
/** Pictures for the choices on the project form. */
export const FORM_ART: Record<string, string> = { "AI agent": "bot", "Chat or voice assistant": "chat", "n8n workflow": "plug", "Shopify store": "bag", "Shopify app": "code", "Custom CRM or CMS": "braces", "SaaS or web app": "cursor", "WordPress site": "blocks", SEO: "seo", "AEO / GEO": "ai", "Google Ads": "mega", "Meta Ads": "mega", GoHighLevel: "bolt", "Care and speed": "bolt", "Something else": "" };

const art = sel("art", "Picture", ART);
const invert = tog("inv", "Swap colours", "White section on the dark theme, black on the light theme.");
const buttons = list("buttons", "Buttons", "Button", [t("label", "Text"), u("href", "Link")], "The first one is filled, the rest are outlined.");
const faqItems = list("items", "Questions", "Question", [t("q", "Question"), a("a", "Answer", "Answer in the first sentence. 40 to 60 words works best for AI answers.")]);
const title = t("title", "Heading"), intro = a("intro", "Intro"), text = a("text", "Text"), points = lines("points", "Tick list");
const icons = list("icons", "Pictures", "Picture", [art], "They change from one to the next while the visitor scrolls. One to six.");

const SHAPES: [string, string][] = [["mountain", "Mountain and sun"], ["robot", "Robot"], ["flow", "Automation"], ["store", "Shop"], ["board", "Dashboard"], ["logo", "Your logo"]];

/** Small moving examples for cards. */
const scene = sel("scene", "Moving example", [["", "None, only the picture"], ["chat", "Robot chat (for the large card)"], ["product", "Product and cart"], ["board", "CRM board"], ["search", "Search result"], ["growth", "Rising line"], ["page", "Page being built"], ["flow", "Form to CRM"], ["calls", "Form to booking"], ["backup", "Backup ring"], ["checks", "Three ticks"], ["voice", "Voice waves"], ["answer", "Answer with source"], ["switches", "Switches"], ["total", "Cart total"], ["move", "Moving a store"], ["spec", "Design guides"], ["review", "Code review"], ["own", "Your account"], ["buy", "Shopping in a chat"], ["hand", "Work handed to the robot"], ["link", "One system, three places"]], "Used with the Moving examples look.");
const say = lines("say", "Words in the example", "One per line. Leave empty for the usual words.");
const MOVING: [string, string] = ["moving", "Moving examples"];

export const BLOCKS: Record<string, { name: string; group: string; note: string; fields: Field[] }> = {
  blockHero: { name: "3D block story", group: "Start of page", note: "One set of blocks becomes something new for each part while the visitor scrolls.", fields: [title, intro, buttons, sel("shape", "First shape", SHAPES), t("nav", "First short name", "Shown in the row at the bottom, like Start."), list("steps", "Parts after the first", "Part", [t("h", "Title"), t("nav", "Short name", "Shown in the row at the bottom."), text, sel("shape", "Blocks build", SHAPES), t("link", "Link text"), u("href", "Link")], "Five fit best."), list("endButtons", "Buttons in the last part", "Button", [t("label", "Text"), u("href", "Link")]), t("label", "Description for screen readers")] },
  toyHero: { name: "Home hero", group: "Start of page", note: "Rolling words and the pieces you can throw.", fields: [t("before", "First words"), t("after", "Last words"), intro, buttons, list("items", "Words and pictures", "Word", [t("word", "Rolling words", "Like AI agents"), t("label", "Name under the picture"), art, u("href", "Link")], "Eight fit best.")] },
  iconHero: { name: "Page title with 3D picture", group: "Start of page", note: "Heading and intro beside a picture made of 3D blocks.", fields: [title, intro, buttons, sel("size", "Size", [["", "Normal"], ["large", "Large"]]), icons] },
  pageHero: { name: "Page title", group: "Start of page", note: "Big heading with the intro beside it.", fields: [title, intro, buttons] },
  storeHero: { name: "Shopify hero with demo store", group: "Start of page", note: "Visitors switch parts of an example store on and off.", fields: [title, intro, buttons, t("note", "Small note")] },
  finder: { name: "Service finder", group: "Start of page", note: "‘I run… and I want to…’ picks three services.", fields: [title, list("who", "I run…", "Choice", [t("label", "Text", "Like an online shop"), t("add", "Always include", "Name of a service below, optional")]), list("want", "I want to…", "Choice", [t("label", "Text", "Like sell more online"), lines("picks", "Services to suggest", "Three names from the list below, one per line.")]), list("items", "Services", "Service", [t("name", "Name"), art, a("why", "Why it helps"), u("href", "Link", "Like #ai for a card on this page.")]), t("note", "Line below"), buttons] },
  blogIndex: { name: "Blog with search", group: "Start of page", note: "Heading, featured guide, topic filters and search.", fields: [title, intro, t("hint", "Search hint"), icons] },

  serviceCards: { name: "Service cards", group: "Services", note: "Picture cards. The first can be large and filled.", fields: [title, intro, sel("look", "Look", [["", "Pictures"], MOVING]), list("items", "Cards", "Card", [t("h", "Title"), text, art, u("href", "Link"), t("link", "Link text"), sel("size", "Size", [["", "Normal"], ["wide", "Large, filled"], ["tall", "Large"]]), scene, say]), invert] },
  serviceStack: { name: "Service stack with demos", group: "Services", note: "Cards that stack while scrolling, each with a moving example.", fields: [title, intro, list("items", "Services", "Service", [t("h", "Title"), t("key", "Short name in the address", "Like ai, for links such as /services/#ai"), text, points, t("link", "Link text"), u("href", "Link"), sel("demo", "Example", [["chat", "Customer chat"], ["shop", "Shop"], ["flow", "Workflow"], ["crm", "CRM board"], ["saas", "Dashboard"], ["wordpress", "Page sections"], ["seo", "AI answer"], ["ads", "Ads funnel"], ["ghl", "Lead timeline"], ["care", "Speed and backups"]])]), invert] },
  serviceGrid: { name: "All service pages", group: "Services", note: "Every service as a card, pulled from Services.", fields: [title, intro, invert] },
  locationLinks: { name: "Places and services", group: "Services", note: "Every service in every country, with live local time.", fields: [title, intro, invert] },

  agentDemo: { name: "Agent demo", group: "AI", note: "An example agent works through a job and waits for approval.", fields: [title, intro, points, t("link", "Link text"), u("href", "Link"), t("note", "Small note"), list("jobs", "Jobs", "Job", [t("name", "Name"), t("from", "Who asks"), a("q", "Request"), lines("steps", "Steps", "Four work best, one per line."), t("label", "Result label"), a("draft", "Result"), t("btn", "Button"), t("ok", "After approval")]), invert] },
  jobPicker: { name: "Job picker", group: "AI", note: "Visitors pick a job and see what you would build.", fields: [title, intro, list("items", "Jobs", "Job", [t("n", "Job"), t("h", "What you build"), text, t("connects", "Connects to"), t("control", "You stay in control")]), buttons, invert] },
  flowDemo: { name: "Flow demo", group: "AI", note: "Example flows that light up step by step.", fields: [title, intro, list("flows", "Flows", "Flow", [t("name", "Name"), text, list("steps", "Steps", "Step", [t("t", "Text"), art], "Five fit best."), t("ok", "Last line")]), rich("more", "Text below"), invert] },
  story: { name: "3D scroll story", group: "3D", note: "A 3D scene that changes while the visitor scrolls through the steps.", fields: [title, intro, sel("scene", "Scene", [["flow", "Blocks become one system (3 steps)"], ["shop", "Phone store (4 steps)"], ["town", "City built block by block (5 steps)"], ["board", "Automation board (5 steps)"]]), list("steps", "Steps", "Step", [t("h", "Title"), text, t("year", "Year or label")]), buttons, t("label", "Description of the scene", "Read to people who cannot see it."), invert] },

  workWall: { name: "3D work wall", group: "Work", note: "Heading and the turning wall of websites, pulled from Work.", fields: [title, intro] },
  workIndex: { name: "Project list", group: "Work", note: "Every website with an industry filter, pulled from Work.", fields: [title, invert] },
  workPicks: { name: "Selected work", group: "Work", note: "A few websites as large pictures or slides.", fields: [title, intro, sel("look", "Look", [["", "Pictures"], ["slides", "Slides that open one by one"]]), list("items", "Websites", "Website", [t("site", "Site name", "Exactly as written under Work."), t("name", "Name to show"), t("line", "Line under the picture")]), buttons, invert] },
  workMap: { name: "3D globe with clients", group: "Work", note: "Lines from Rajkot to each client.", fields: [title, intro, list("places", "Places", "Place", [t("n", "Place"), t("s", "Clients there"), t("la", "Latitude", "Like 43.65"), t("lo", "Longitude", "Like -79.38")]), invert] },
  caseCard: { name: "Case study card", group: "Work", note: "One project with a large picture.", fields: [t("meta", "Small line"), title, text, buttons, img("image", "Picture"), t("alt", "Picture description"), invert] },
  simulator: { name: "Follow-up simulator", group: "Work", note: "Visitors play a lead and see what the automation does.", fields: [title, intro, invert] },
  progress: { name: "Project status", group: "Work", note: "Steps that are done or still open.", fields: [title, intro, list("items", "Steps", "Step", [t("h", "Text"), tog("done", "Done")]), sel("look", "Look", [["", "Boxes"], ["line", "One line"]]), buttons, invert] },

  cards: { name: "Picture cards", group: "Content", note: "Short cards with or without pictures.", fields: [title, intro, sel("look", "Look", [["", "Three per row, picture on top"], ["side", "Two per row, picture on the left"], ["plain", "Three per row, no picture"], MOVING]), list("items", "Cards", "Card", [t("h", "Title"), text, art, scene, say]), invert] },
  rows: { name: "Picture rows", group: "Content", note: "Picture, title and text in long rows.", fields: [title, intro, sel("look", "Look", [["", "Long rows"], MOVING]), list("items", "Rows", "Row", [t("h", "Title"), text, art, scene, say]), invert] },
  toolRows: { name: "Tool board", group: "Content", note: "Visitors pick a job and see which tools do it. Without jobs it shows large names with text.", fields: [title, intro, list("items", "Tools", "Tool", [t("h", "Name"), text], "Six fit best."), list("jobs", "Jobs", "Job", [t("name", "Job"), lines("steps", "Three steps", "One per line: tool name, colon, what it does. Write AI for the model the visitor picks. Like: n8n: Catches each new message"), t("end", "Last step for you")], "Four fit best."), lines("models", "AI models to swap", "Two tool names from the list above, one per line."), t("note", "Small note"), buttons, invert] },
  features: { name: "Two columns with lines", group: "Content", note: "Short titles and texts, two per row, or gates that open for exactly four.", fields: [title, intro, sel("look", "Look", [["", "Two columns"], ["gates", "Gates (needs 4 points)"]]), list("items", "Points", "Point", [t("h", "Title"), text, sel("icon", "Sign on the gate", [["", "Tick"], ["clock", "Clock"], ["person", "Person"], ["stop", "Stop"], ["key", "Key"], ["log", "List"], ["test", "Test"]])]), invert] },
  columns: { name: "Three columns with links", group: "Content", note: "Title, text and a link in each column.", fields: [title, intro, sel("look", "Look", [["", "Columns"], MOVING]), list("items", "Columns", "Column", [t("h", "Title"), text, t("link", "Link text"), u("href", "Link"), scene, say]), invert] },
  pairs: { name: "Title and text rows", group: "Content", note: "Good for problems and how they were solved.", fields: [title, intro, sel("look", "Look", [["", "Rows"], ["lit", "Large rows that light up"]]), list("items", "Rows", "Row", [t("h", "Title"), text]), invert] },
  compare: { name: "Two lists side by side", group: "Content", note: "Like a good fit and not yet. As a scale, visitors press the lines that are true.", fields: [title, intro, sel("look", "Look", [["", "Two lists"], ["scale", "Scale (up to 5 lines each)"]]), t("left", "Left title"), lines("leftList", "Left list"), t("right", "Right title"), lines("rightList", "Right list"), t("stop", "Line that always means no", "Copy one line of the right list exactly. Only for the scale."), lines("msgs", "What the scale says", "Five lines, each: title | text. In this order: at the start, clear yes, probably yes, both ways, not yet. Empty means the words about AI."), invert] },
  split: { name: "Heading with text and ticks", group: "Content", note: "Heading on the left, details on the right.", fields: [title, intro, text, points, sel("look", "Tick list look", [["", "Ticks"], ["chat", "AI shopping chat (needs 4 lines)"]]), buttons, invert] },
  steps: { name: "Steps", group: "Content", note: "Numbered process, four per row, or a mountain climb for exactly four steps.", fields: [title, intro, sel("look", "Look", [["numbers", "Numbers"], ["climb", "Mountain climb (needs 4 steps)"]]), sel("pics", "Pictures on the mountain", [["", "Chat, plan, website"], ["contact", "Message, chat, call"]]), list("items", "Steps", "Step", [t("h", "Title"), text]), invert] },
  stats: { name: "Numbers", group: "Content", note: "Up to four large numbers in a row.", fields: [title, intro, sel("look", "Look", [["", "Numbers"], ["live", "Large cards with a small picture"]]), list("items", "Numbers", "Number", [t("n", "Number"), text, sel("show", "Small picture", [["", "None"], ["words", "Words that change"], ["dots", "Bouncing dots"], ["blocks", "One block for each"], ["join", "Two boxes joining one"]]), lines("say", "Words in the picture", "Three, one per line. For changing words and joining boxes.")]), invert] },
  faq: { name: "Questions and answers", group: "Content", note: "Adds FAQ data for search engines and AI.", fields: [title, intro, buttons, faqItems, sel("art", "Who answers", [["", "AI robot, or the service picture"], ...ART]), invert] },
  answer: { name: "Question and direct answer", group: "Content", note: "Made for AI answers and featured snippets.", fields: [t("title", "Question"), a("answer", "Direct answer", "40 to 60 words that stand on their own."), rich("html", "More detail"), buttons, list("facts", "Facts", "Fact", [t("k", "Label"), t("v", "Value"), u("href", "Link, optional")]), invert] },
  richText: { name: "Text", group: "Content", note: "Headings, paragraphs, lists, links and pictures.", fields: [title, rich("html", "Text"), invert] },
  mediaText: { name: "Text with picture", group: "Content", note: "Text on one side, picture on the other.", fields: [title, rich("html", "Text"), img("image", "Picture"), t("alt", "Picture description"), sel("side", "Picture side", [["right", "Right"], ["left", "Left"]]), buttons, invert] },
  zoomPicture: { name: "Picture to look at closely", group: "Content", note: "Visitors zoom into a screenshot with buttons or the mouse.", fields: [title, text, points, img("image", "Picture"), t("alt", "Picture description"), list("spots", "Zoom buttons", "Button", [t("name", "Button text"), t("zoom", "Zoom", "Like 2.5"), t("x", "Across, 0 to 100"), t("y", "Down, 0 to 100")]), invert] },
  roleDemo: { name: "Roles to try", group: "Content", note: "Visitors pick a role and see which sections stay open.", fields: [title, text, points, img("image", "Picture"), t("alt", "Picture description"), lines("parts", "Sections"), list("roles", "Roles", "Role", [t("name", "Role"), lines("sees", "Sections this role sees", "Exactly as written above. Leave empty for all."), t("say", "Line below")]), invert] },
  counterDemo: { name: "Counter sale to try", group: "Content", note: "Visitors scan two labels and complete a sale.", fields: [title, text, lines("points", "Numbered steps"), img("image", "Picture"), t("alt", "Picture description"), list("pieces", "Products", "Product", [t("name", "Name"), t("code", "Code"), t("price", "Price in rupees", "Digits only")], "Two."), invert] },
  stack: { name: "Tool list", group: "Content", note: "Grouped skills or tools.", fields: [title, list("groups", "Groups", "Group", [t("h", "Title"), lines("items", "Items")]), invert] },
  plugin: { name: "Product with banner", group: "Content", note: "Like MG True Backup.", fields: [title, text, buttons, img("image", "Banner"), t("alt", "Banner description"), invert] },
  topicList: { name: "Blog topics", group: "Blog", note: "Every topic as a card, pulled from Blog topics.", fields: [title, intro, t("askTitle", "Last card title", "Links to the contact page. Leave empty to hide it."), t("askText", "Last card text"), invert] },
  postList: { name: "Blog posts", group: "Blog", note: "Latest published posts.", fields: [title, intro, sel("limit", "How many", [["3", "3"], ["6", "6"], ["0", "All"]]), invert] },

  brief: { name: "Project form with letter", group: "Contact", note: "The three-step form. Edit its fields under Forms.", fields: [t("greeting", "First line of the letter", "Like: Hi Mahekgiri team,")] },
  form: { name: "Form", group: "Contact", note: "Any form you made under Forms.", fields: [title, intro, { key: "form", label: "Form", kind: "form", help: "Create and edit forms under Forms." }, invert] },
  ways: { name: "Ways to reach you", group: "Contact", note: "WhatsApp, email, phone and LinkedIn from Settings.", fields: [title, intro, invert] },
  zones: { name: "Working hours and time zones", group: "Contact", note: "Live hours in other cities, with a day you can play.", fields: [title, intro, invert] },
  cta: { name: "Call to action", group: "Contact", note: "One line with a button.", fields: [t("text", "Text"), t("label", "Button text"), u("href", "Link"), invert] },
};
/** These bring their own page heading. */
export const HEROES = ["blockHero", "toyHero", "iconHero", "pageHero", "storeHero", "finder", "blogIndex", "workWall"];
export const hasHero = (blocks?: Block[]) => { const b = blocks?.find((x) => !x.hidden); return !!b && HEROES.includes(b.type); };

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
    name: "Services", one: "service", prefix: "services/", note: "Each has its own page and shows in the places list.", blocks: true,
    fields: [t("name", "Short name", "Used in menus and lists."), t("tip", "One-line description"), art, sel("toy", "Example beside the heading", [["", "The 3D picture"], ["ads", "Ads: what one lead costs"], ["seo", "SEO: search, answer, AI chat"], ["cms", "CMS: who sees what"], ["saas", "SaaS: version one"], ["wp", "WordPress: move the sections"]]), a("answer", "Quick answer", "40 to 60 words, shown under the heading. Not shown when the first section below is a page title."), ...geo],
  },
  location: {
    name: "Locations", one: "location", prefix: "", note: "Country, city and local service pages.", blocks: true,
    fields: [t("place", "Place name", "Like Rajkot or the UK"), sel("level", "Kind", [["country", "Country"], ["city", "City"], ["service", "Service in a country or city"]]), t("country", "Country code", "Two letters, like IN"), t("service", "Service address", "For service pages, like wordpress-development"), a("answer", "Quick answer", "40 to 60 words, shown under the heading."), art, ...geo],
  },
  work: {
    name: "Work", one: "site", prefix: "work/", note: "Client sites and case studies.", blocks: true,
    fields: [tog("story", "Longer case study", "Built from the sections below. It stays out of the website list and the count."), t("host", "Site name"), u("url", "Live address"), a("what", "Description"), sel("cat", "Industry", CATS), t("client", "Client type", "Like Exotic car rental. Shows in the client list."), t("place", "Place"), img("image", "Screenshot"), t("alt", "Screenshot description"), t("clientName", "Client name"), t("role", "Role"), t("stack", "Stack"), lines("problem", "The problem", "One paragraph per line."), lines("steps", "The approach", "One step per line. Not shown when there are needs and parts below."), list("needs", "What people needed", "Need", [t("text", "Need"), t("parts", "Answered by", "Numbers from the next list, like 1, 3")]), list("parts", "Parts that answer it", "Part", [t("h", "Title"), text]), lines("map", "Main parts of the site", "Up to seven, without the home page. One per line.")],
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
