import { ART, type Field } from "./schema";
import { DEFAULT_THEME, type Palette, type Theme } from "./theme";
import { DEFAULT_FORMS, type FormDef } from "./forms";

export type Link = { label: string; href: string; menu?: "" | "services" | "work" };
export type MenuItem = { group: string; label: string; note: string; href: string; art: string; points: string[] };
export type MenuSite = { label: string; note: string; href: string; image: string };
export type MenuText = { note: string; helpLabel: string; helpHref: string; caseMeta: string; caseTitle: string; caseLink: string; caseHref: string; caseImage: string; workTitle: string; workNote: string };
export type Settings = {
  business: { name: string; person: string; role: string; about: string; email: string; phone: string; whatsapp: string; linkedin: string; profiles: string[]; street: string; city: string; region: string; postcode: string; country: string; lat: string; lng: string; opens: string; closes: string; priceRange: string; mapUrl: string; areas: string[] };
  look: { ctaLabel: string; ctaHref: string; footerTitle: string; footerNote: string; footerAbout: string; copyright: string; wordmark: string; authorNote: string; skyline: boolean };
  seo: { titleEnd: string; description: string; google: string; bing: string; aiSearch: boolean; aiTraining: boolean; llmsIntro: string };
  chat: { on: boolean; title: string; hello: string; quick: string[]; answers: { q: string; a: string }[] };
  emails: { on: boolean; subject: string; title: string; text: string; stepsTitle: string; steps: string[]; more: string };
  header: Link[];
  menuServices: MenuItem[];
  menuWork: MenuSite[];
  menuText: MenuText;
  footerServices: Link[];
  footerPages: Link[];
  theme: Theme;
  themePast: Theme[];
  palettes: Palette[];
  forms: FormDef[];
};

export const DEFAULTS: Settings = {
  business: {
    name: "Mahekgiri", person: "Mahekgiri Gosai", role: "Founder and senior web developer",
    about: "Mahekgiri is an AI-first web agency in Rajkot, Gujarat, India, led by Mahekgiri Gosai (Mahek Giri). It builds AI agents, n8n and GoHighLevel automation, Shopify stores and apps, custom CRM, CMS and SaaS products and WordPress websites, and runs SEO, Google Ads and Meta Ads.",
    email: "hello@mahekgiri.com", phone: "+91 87809 02689", whatsapp: "918780902689", linkedin: "https://linkedin.com/in/mahekgirigosai-84352a214",
    profiles: ["https://wordpress.org/plugins/mg-true-backup/"],
    street: "", city: "Rajkot", region: "Gujarat", postcode: "", country: "IN", lat: "22.3039", lng: "70.8022", opens: "10:00", closes: "19:00", priceRange: "", mapUrl: "",
    areas: ["Rajkot", "Ahmedabad", "Gujarat", "India", "United States", "United Kingdom", "Canada", "Australia", "United Arab Emirates"],
  },
  look: {
    ctaLabel: "Start a project", ctaHref: "/contact/", footerTitle: "Which job should AI take off your desk?", footerNote: "Tell us in two lines. You get questions, a rough scope and next steps within 1 working day.",
    footerAbout: "AI-first web agency in Rajkot, India. Led by Mahekgiri Gosai.", copyright: "Mahekgiri", wordmark: "mahekgiri", skyline: true,
    authorNote: "Founder of Mahekgiri, an AI-first web agency in Rajkot, India. He has built custom websites since 2021 and makes the MG True Backup plugin.",
  },
  seo: { titleEnd: " | Mahekgiri", description: "AI-first web agency in Rajkot, India: AI agents, Shopify stores and apps, custom CRM, CMS and SaaS, WordPress, SEO and ads.", google: "", bing: "", aiSearch: true, aiTraining: true, llmsIntro: "" },
  chat: {
    on: true, title: "Need help?", hello: "Hi! I'm the automatic helper. I'm here day and night to answer questions about services, prices and timing.",
    quick: ["What services do you offer?", "What is an AI agent?", "How do you price a project?", "Can I talk to a person?"], answers: [],
  },
  emails: {
    on: true, subject: "We got your message, {name}", title: "Thanks, {name}. We got your message.", text: "A real person reads it and replies within 1 working day.",
    stepsTitle: "What happens next", steps: ["We read what you wrote and check what you need.", "We write back with a few questions and a rough scope.", "If it is a good fit, we have a short call and send you a plan with timing and price."], more: "Is it urgent, or did you forget something? WhatsApp is fastest.",
  },
  header: [{ label: "Services", href: "/services/", menu: "services" }, { label: "AI solutions", href: "/services/ai-solutions/" }, { label: "Shopify", href: "/services/shopify/" }, { label: "Work", href: "/work/", menu: "work" }, { label: "About", href: "/about/" }, { label: "Blog", href: "/blog/" }],
  menuServices: [
    { group: "AI and automation", label: "AI agents", note: "Handle repeated jobs, ask a person first", href: "/services/ai-solutions/", art: "bot", points: ["Support, sales and back-office agents", "Chat and voice assistants", "Document search with sources"] },
    { group: "AI and automation", label: "n8n workflows", note: "Connect the apps you already use", href: "/services/#n8n", art: "cursor", points: ["Forms, email, CRM and store connected", "AI steps with GPT or Claude", "A human approval where you want one"] },
    { group: "AI and automation", label: "GoHighLevel", note: "Pipelines, follow-ups and AI agents", href: "/services/gohighlevel-automation/", art: "plug", points: ["Pipelines, calendars and follow-ups", "Automations built to your process", "AI agents for chat, SMS and calls"] },
    { group: "Websites and software", label: "Shopify stores and apps", note: "New stores, themes and custom apps", href: "/services/shopify/", art: "bag", points: ["Store setup and migration", "Custom sections and themes", "Private and public apps"] },
    { group: "Websites and software", label: "WordPress", note: "Themes and plugins your team can edit", href: "/services/wordpress-development/", art: "blocks", points: ["ACF Flexible Content themes", "Elementor, Divi and Gutenberg", "WooCommerce and custom plugins"] },
    { group: "Websites and software", label: "Custom CRM and CMS", note: "Shaped around your clients and roles", href: "/services/custom-cms/", art: "braces", points: ["Your own fields, stages and roles", "Dashboards and reports", "AI summaries and drafts built in"] },
    { group: "Websites and software", label: "SaaS and web apps", note: "From idea to a first paying version", href: "/services/saas-development/", art: "code", points: ["User accounts and dashboards", "Subscriptions and billing", "AI features inside the product"] },
    { group: "Growth and care", label: "SEO, AEO and GEO", note: "Found in search and in AI answers", href: "/services/seo/", art: "seo", points: ["Technical SEO and Core Web Vitals", "Pages that answer one question well", "Schema.org structured data"] },
    { group: "Growth and care", label: "Google and Meta Ads", note: "See what each lead costs", href: "/services/google-meta-ads/", art: "mega", points: ["Search, Shopping and Performance Max", "Facebook and Instagram campaigns", "Conversion tracking"] },
    { group: "Growth and care", label: "Care, speed and backups", note: "Updates, monitoring and fast pages", href: "/services/#care", art: "bolt", points: ["Updates tested on staging", "Backups with MG True Backup", "Speed and Core Web Vitals fixes"] },
  ],
  menuWork: [
    { label: "GUJ Patolas", note: "Online store and counter sales", href: "/work/guj-patolas-online-store/", image: "/work/guj-patolas-home.webp" },
    { label: "York Chutes Ltd.", note: "Chutes and ventilation, Ontario", href: "/work/york-chutes/", image: "/work/york-chutes.webp" },
    { label: "Focus North Academy", note: "Tutoring academy, Toronto", href: "/work/focusnorthacademy-com/", image: "/work/focus-north-academy.webp" },
    { label: "Seraphim Supercars", note: "Luxury car rental, Miami", href: "/work/seraphimsupercars-com/", image: "/work/seraphim-supercars.webp" },
  ],
  menuText: {
    note: "Not sure which one you need?", helpLabel: "Tell us the problem", helpHref: "/contact/",
    caseMeta: "Case study: GoHighLevel automation", caseTitle: "No open-house visitor forgotten", caseLink: "Try it yourself", caseHref: "/work/gohighlevel-real-estate-automation/", caseImage: "/scene/board.webp",
    workTitle: "Websites", workNote: "Every project has its own page.",
  },
  footerServices: [
    { label: "AI agents & automation", href: "/services/ai-solutions/" }, { label: "Shopify stores & apps", href: "/services/shopify/" }, { label: "Custom CRM, CMS & SaaS", href: "/services/custom-cms/" }, { label: "WordPress", href: "/services/wordpress-development/" },
    { label: "SEO, AEO & GEO", href: "/services/seo/" }, { label: "Google & Meta Ads", href: "/services/google-meta-ads/" }, { label: "GoHighLevel & AI agents", href: "/services/gohighlevel-automation/" }, { label: "Care, speed & backups", href: "/services/#care" },
  ],
  footerPages: [{ label: "Work", href: "/work/" }, { label: "About", href: "/about/" }, { label: "Blog", href: "/blog/" }, { label: "Where we work", href: "/locations/" }, { label: "Contact", href: "/contact/" }, { label: "MG True Backup", href: "https://wordpress.org/plugins/mg-true-backup/" }],
  theme: DEFAULT_THEME,
  themePast: [],
  palettes: [],
  forms: DEFAULT_FORMS,
};

const f = (key: string, label: string, kind: Field["kind"] = "text", help?: string, options?: Field["options"]): Field => ({ key, label, kind, help, options });
export const LINK_FIELDS: Field[] = [f("label", "Text"), f("href", "Link", "url"), f("menu", "Opens", "select", undefined, [["", "Just a link"], ["services", "Services panel"], ["work", "Work panel"]])];
export const MENU_FIELDS: Field[] = [f("label", "Text"), f("group", "Column", "text", "Services with the same column name sit together. Three columns fit."), f("note", "Short line"), f("href", "Link", "url"), f("art", "Picture", "select", undefined, ART), f("points", "Lines in the preview", "lines", "Shown beside the menu when someone points at this service. Three works best.")];
export const SITE_FIELDS: Field[] = [f("label", "Name"), f("note", "Short line"), f("href", "Link", "url"), f("image", "Picture", "image")];
export const MENU_TEXT: Field[] = [f("note", "Services: question at the bottom"), f("helpLabel", "Services: link beside it"), f("helpHref", "Services: address of that link", "url"), f("workTitle", "Work: heading above the websites"), f("workNote", "Work: line at the bottom"), f("caseMeta", "Case study: small line"), f("caseTitle", "Case study: title"), f("caseLink", "Case study: link text"), f("caseHref", "Case study: link", "url"), f("caseImage", "Case study: picture", "image")];
export const SETTING_GROUPS: { key: "business" | "look" | "seo" | "chat" | "emails"; name: string; note: string; fields: Field[] }[] = [
  { key: "business", name: "Business details", note: "Used on the site and in the local business data search engines read. Keep it identical to your Google Business Profile.", fields: [f("name", "Brand name"), f("person", "Your full name"), f("role", "Role"), f("about", "One-paragraph description", "area"), f("email", "Email"), f("phone", "Phone"), f("whatsapp", "WhatsApp number", "text", "Digits only, with country code."), f("linkedin", "LinkedIn", "url"), f("profiles", "Other profiles", "lines", "Full links, one per line. Example: Google Business Profile, GitHub, Upwork."), f("street", "Street address"), f("city", "City"), f("region", "State"), f("postcode", "PIN code"), f("country", "Country code"), f("lat", "Latitude"), f("lng", "Longitude"), f("opens", "Opens (IST)"), f("closes", "Closes (IST)"), f("priceRange", "Price range", "text", "Optional, like ₹₹"), f("mapUrl", "Google Maps link", "url"), f("areas", "Areas you serve", "lines")] },
  { key: "look", name: "Header, footer and shared text", note: "Menus are under Menus. Colours and fonts are under Design.", fields: [f("wordmark", "Logo and large footer word"), f("ctaLabel", "Main button text"), f("ctaHref", "Main button link", "url"), f("footerTitle", "Footer heading"), f("footerNote", "Text beside the footer heading", "area"), f("footerAbout", "Text under the footer logo", "area"), f("copyright", "Copyright name"), f("skyline", "Show the moving line of website parts in the footer", "toggle"), f("authorNote", "Author note under blog posts", "area")] },
  { key: "seo", name: "Search and AI", note: "Defaults for every page.", fields: [f("titleEnd", "Added after page titles"), f("description", "Fallback description", "area"), f("google", "Google Search Console code", "text", "Only the content value of the tag."), f("bing", "Bing Webmaster code"), f("aiSearch", "Let AI search tools read the site", "toggle", "ChatGPT search, Perplexity, Claude and similar. Needed to be cited in AI answers."), f("aiTraining", "Let AI companies train on the site", "toggle", "GPTBot, ClaudeBot, Google-Extended and similar."), f("llmsIntro", "Extra text for llms.txt", "area")] },
  { key: "chat", name: "Chat helper", note: "Answers visitors day and night from what is written on your site. When it doesn't know, it takes a message for you.", fields: [f("on", "Show the chat helper", "toggle"), f("title", "Button text"), f("hello", "First message", "area"), f("quick", "Suggested questions", "lines", "One per line. Four works best."), { key: "answers", label: "Your own answers", kind: "list", itemLabel: "Answer", help: "These come first. A short question works best, such as ‘Do you offer EMI?’", fields: [f("q", "Question or key words"), f("a", "Answer", "area")] }] },
  { key: "emails", name: "Email to visitors", note: "Sent to people right after they send a form or a chat message with their email address. It needs working Email alerts under Alerts, where you can also see how both emails look. Write {name} where the first name should go.", fields: [f("on", "Send visitors a thank-you email", "toggle"), f("subject", "Subject"), f("title", "Heading"), f("text", "Text", "area"), f("stepsTitle", "Heading above the steps"), f("steps", "Steps", "lines", "One per line, up to five. Leave empty to hide them."), f("more", "Line above the buttons", "area", "The buttons open your WhatsApp and email from Business details.")] },
];
