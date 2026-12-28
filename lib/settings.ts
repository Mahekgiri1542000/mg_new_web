import type { Field } from "./schema";

export type Link = { label: string; href: string; menu?: "" | "services" | "work" };
export type Settings = {
  business: { name: string; person: string; role: string; about: string; email: string; phone: string; whatsapp: string; linkedin: string; profiles: string[]; street: string; city: string; region: string; postcode: string; country: string; lat: string; lng: string; opens: string; closes: string; priceRange: string; mapUrl: string; areas: string[] };
  look: { accent: string; footerTitle1: string; footerTitle2: string; footerText: string; copyright: string; wordmark: string; megaTitle: string; megaText: string; authorNote: string };
  seo: { titleEnd: string; description: string; google: string; bing: string; aiSearch: boolean; aiTraining: boolean; llmsIntro: string };
  header: Link[];
  footerPages: Link[];
};

export const HUES: Record<string, { hv: string; hk: string; hw: string; turn: string }> = {
  Orange: { hv: "#F96300", hk: "#FF7A1F", hw: "#BF4600", turn: "0deg" },
  "Electric blue": { hv: "#2D6BFA", hk: "#77A0FF", hw: "#0B53F9", turn: "195deg" },
  Violet: { hv: "#8D4EFA", hk: "#B68DFF", hw: "#792FFA", turn: "238deg" },
  Green: { hv: "#038845", hk: "#00BA5D", hw: "#03753C", turn: "122deg" },
  "Hot pink": { hv: "#E4066E", hk: "#FF6FB2", hw: "#C6055F", turn: "308deg" },
  "Red-orange": { hv: "#DB3900", hk: "#FF5B2B", hw: "#CC3500", turn: "-12deg" },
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
    accent: "Orange", footerTitle1: "Let's ship", footerTitle2: "something good.",
    footerText: "WordPress, custom CMS, SaaS and AI-based solutions, SEO, Google Ads, Meta Ads and GHL automation. Rajkot, India.",
    copyright: "Mahekgiri Gosai", wordmark: "mahekgiri", megaTitle: "Got a build in the backlog?", megaText: "Send the brief and I'll reply with a plan.",
    authorNote: "Senior WordPress Developer in Rajkot, India, currently at Teqto Infotech. I've built custom WordPress sites since 2021, and I make the MG True Backup plugin.",
  },
  seo: { titleEnd: " | Mahek Giri", description: "Freelance WordPress developer in Rajkot, India: custom themes, plugins, Figma-to-WordPress and Elementor sites for agencies in the USA, Canada & Australia.", google: "", bing: "", aiSearch: true, aiTraining: true, llmsIntro: "" },
  header: [{ label: "./home", href: "/" }, { label: "./services", href: "/services/", menu: "services" }, { label: "./work", href: "/work/", menu: "work" }, { label: "./about", href: "/about/" }, { label: "./blog", href: "/blog/" }, { label: "./contact", href: "/contact/" }],
  footerPages: [{ label: "./home", href: "/" }, { label: "./work", href: "/work/" }, { label: "./about", href: "/about/" }, { label: "./blog", href: "/blog/" }, { label: "./locations", href: "/locations/" }, { label: "./contact", href: "/contact/" }],
};

const f = (key: string, label: string, kind: Field["kind"] = "text", help?: string, options?: Field["options"]): Field => ({ key, label, kind, help, options });
export const LINK_FIELDS: Field[] = [f("label", "Text"), f("href", "Link", "url"), f("menu", "Opens", "select", undefined, [["", "Just a link"], ["services", "Services panel"], ["work", "Work panel"]])];
export const SETTING_GROUPS: { key: "business" | "look" | "seo"; name: string; note: string; fields: Field[] }[] = [
  { key: "business", name: "Business details", note: "Used on the site and in the local business data search engines read. Keep it identical to your Google Business Profile.", fields: [f("name", "Brand name"), f("person", "Your full name"), f("role", "Role"), f("about", "One-paragraph description", "area"), f("email", "Email"), f("phone", "Phone"), f("whatsapp", "WhatsApp number", "text", "Digits only, with country code."), f("linkedin", "LinkedIn", "url"), f("profiles", "Other profiles", "lines", "Full links, one per line. Example: Google Business Profile, GitHub, Upwork."), f("street", "Street address"), f("city", "City"), f("region", "State"), f("postcode", "PIN code"), f("country", "Country code"), f("lat", "Latitude"), f("lng", "Longitude"), f("opens", "Opens (IST)"), f("closes", "Closes (IST)"), f("priceRange", "Price range", "text", "Optional, like ₹₹"), f("mapUrl", "Google Maps link", "url"), f("areas", "Areas you serve", "lines")] },
  { key: "look", name: "Look and footer", note: "Brand colour and shared text.", fields: [f("accent", "Accent colour", "select", undefined, Object.keys(HUES)), f("footerTitle1", "Footer heading, line 1"), f("footerTitle2", "Footer heading, line 2"), f("footerText", "Footer text", "area"), f("copyright", "Copyright name"), f("wordmark", "Large footer word"), f("megaTitle", "Services panel title"), f("megaText", "Services panel text"), f("authorNote", "Author note under blog posts", "area")] },
  { key: "seo", name: "Search and AI", note: "Defaults for every page.", fields: [f("titleEnd", "Added after page titles"), f("description", "Fallback description", "area"), f("google", "Google Search Console code", "text", "Only the content value of the tag."), f("bing", "Bing Webmaster code"), f("aiSearch", "Let AI search tools read the site", "toggle", "ChatGPT search, Perplexity, Claude and similar. Needed to be cited in AI answers."), f("aiTraining", "Let AI companies train on the site", "toggle", "GPTBot, ClaudeBot, Google-Extended and similar."), f("llmsIntro", "Extra text for llms.txt", "area")] },
];
