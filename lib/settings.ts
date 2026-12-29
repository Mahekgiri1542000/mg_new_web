import type { Field } from "./schema";
import { DEFAULT_THEME, type Palette, type Theme } from "./theme";
import { DEFAULT_FORMS, type FormDef } from "./forms";

export type Link = { label: string; href: string; menu?: "" | "services" | "work" };
export type Settings = {
  business: { name: string; person: string; role: string; about: string; email: string; phone: string; whatsapp: string; linkedin: string; profiles: string[]; street: string; city: string; region: string; postcode: string; country: string; lat: string; lng: string; opens: string; closes: string; priceRange: string; mapUrl: string; areas: string[] };
  look: { footerTitle1: string; footerTitle2: string; footerText: string; copyright: string; wordmark: string; megaTitle: string; megaText: string; authorNote: string; skyline: boolean };
  seo: { titleEnd: string; description: string; google: string; bing: string; aiSearch: boolean; aiTraining: boolean; llmsIntro: string };
  chat: { on: boolean; title: string; hello: string; quick: string[]; answers: { q: string; a: string }[] };
  header: Link[];
  footerPages: Link[];
  theme: Theme;
  themePast: Theme[];
  palettes: Palette[];
  forms: FormDef[];
};

export const DEFAULTS: Settings = {
  business: {
    name: "Mahek Giri", person: "Mahekgiri Gosai", role: "Senior WordPress Developer",
    about: "Mahekgiri Gosai (Mahek Giri) is a senior WordPress developer in Rajkot, Gujarat, India. The work covers custom WordPress sites, custom CMS, SaaS and AI-based solutions, plus SEO, Google Ads, Meta Ads and GoHighLevel automation.",
    email: "hello@mahekgiri.com", phone: "+91 87809 02689", whatsapp: "918780902689", linkedin: "https://linkedin.com/in/mahekgirigosai-84352a214",
    profiles: ["https://wordpress.org/plugins/mg-true-backup/"],
    street: "", city: "Rajkot", region: "Gujarat", postcode: "", country: "IN", lat: "22.3039", lng: "70.8022", opens: "10:00", closes: "19:00", priceRange: "", mapUrl: "",
    areas: ["Rajkot", "Ahmedabad", "Gujarat", "India", "United States", "United Kingdom", "Canada", "Australia", "United Arab Emirates"],
  },
  look: {
    footerTitle1: "Let's ship", footerTitle2: "something good.",
    footerText: "WordPress, custom CMS, SaaS and AI-based solutions, SEO, Google Ads, Meta Ads and GHL automation. Rajkot, India.",
    copyright: "Mahekgiri Gosai", wordmark: "mahekgiri", skyline: true, megaTitle: "Got a build in the backlog?", megaText: "Send the brief and I'll reply with a plan.",
    authorNote: "Senior WordPress Developer in Rajkot, India, currently at Teqto Infotech. I've built custom WordPress sites since 2021, and I make the MG True Backup plugin.",
  },
  seo: { titleEnd: " | Mahek Giri", description: "Freelance WordPress developer in Rajkot, India: custom themes, plugins, Figma-to-WordPress and Elementor sites for agencies in the USA, Canada & Australia.", google: "", bing: "", aiSearch: true, aiTraining: true, llmsIntro: "" },
  chat: {
    on: true, title: "Need help?", hello: "Hi! I'm the automatic helper. I'm here day and night to answer questions about services, prices and timing.",
    quick: ["What services do you offer?", "How much does a website cost?", "How long does a website take?", "Can I talk to a person?"], answers: [],
  },
  header: [{ label: "./home", href: "/" }, { label: "./services", href: "/services/", menu: "services" }, { label: "./work", href: "/work/", menu: "work" }, { label: "./about", href: "/about/" }, { label: "./blog", href: "/blog/" }, { label: "./contact", href: "/contact/" }],
  footerPages: [{ label: "./home", href: "/" }, { label: "./work", href: "/work/" }, { label: "./about", href: "/about/" }, { label: "./blog", href: "/blog/" }, { label: "./locations", href: "/locations/" }, { label: "./contact", href: "/contact/" }],
  theme: DEFAULT_THEME,
  themePast: [],
  palettes: [],
  forms: DEFAULT_FORMS,
};

const f = (key: string, label: string, kind: Field["kind"] = "text", help?: string, options?: Field["options"]): Field => ({ key, label, kind, help, options });
export const LINK_FIELDS: Field[] = [f("label", "Text"), f("href", "Link", "url"), f("menu", "Opens", "select", undefined, [["", "Just a link"], ["services", "Services panel"], ["work", "Work panel"]])];
export const SETTING_GROUPS: { key: "business" | "look" | "seo" | "chat"; name: string; note: string; fields: Field[] }[] = [
  { key: "business", name: "Business details", note: "Used on the site and in the local business data search engines read. Keep it identical to your Google Business Profile.", fields: [f("name", "Brand name"), f("person", "Your full name"), f("role", "Role"), f("about", "One-paragraph description", "area"), f("email", "Email"), f("phone", "Phone"), f("whatsapp", "WhatsApp number", "text", "Digits only, with country code."), f("linkedin", "LinkedIn", "url"), f("profiles", "Other profiles", "lines", "Full links, one per line. Example: Google Business Profile, GitHub, Upwork."), f("street", "Street address"), f("city", "City"), f("region", "State"), f("postcode", "PIN code"), f("country", "Country code"), f("lat", "Latitude"), f("lng", "Longitude"), f("opens", "Opens (IST)"), f("closes", "Closes (IST)"), f("priceRange", "Price range", "text", "Optional, like ₹₹"), f("mapUrl", "Google Maps link", "url"), f("areas", "Areas you serve", "lines")] },
  { key: "look", name: "Footer and shared text", note: "Shared text. Colours and fonts are under Design.", fields: [f("footerTitle1", "Footer heading, line 1"), f("footerTitle2", "Footer heading, line 2"), f("footerText", "Footer text", "area"), f("copyright", "Copyright name"), f("wordmark", "Large footer word"), f("skyline", "Show the moving line of website parts in the footer", "toggle"), f("megaTitle", "Services panel title"), f("megaText", "Services panel text"), f("authorNote", "Author note under blog posts", "area")] },
  { key: "seo", name: "Search and AI", note: "Defaults for every page.", fields: [f("titleEnd", "Added after page titles"), f("description", "Fallback description", "area"), f("google", "Google Search Console code", "text", "Only the content value of the tag."), f("bing", "Bing Webmaster code"), f("aiSearch", "Let AI search tools read the site", "toggle", "ChatGPT search, Perplexity, Claude and similar. Needed to be cited in AI answers."), f("aiTraining", "Let AI companies train on the site", "toggle", "GPTBot, ClaudeBot, Google-Extended and similar."), f("llmsIntro", "Extra text for llms.txt", "area")] },
  { key: "chat", name: "Chat helper", note: "Answers visitors day and night from what is written on your site. When it doesn't know, it takes a message for you.", fields: [f("on", "Show the chat helper", "toggle"), f("title", "Button text"), f("hello", "First message", "area"), f("quick", "Suggested questions", "lines", "One per line. Four works best."), { key: "answers", label: "Your own answers", kind: "list", itemLabel: "Answer", help: "These come first. A short question works best, such as ‘Do you offer EMI?’", fields: [f("q", "Question or key words"), f("a", "Answer", "area")] }] },
];
