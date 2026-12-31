import type { Metadata, Viewport } from "next";
import { Archivo, Bricolage_Grotesque, DM_Sans, Fraunces, IBM_Plex_Mono, Inter, JetBrains_Mono, Manrope, Outfit, Playfair_Display, Plus_Jakarta_Sans, Sora, Space_Grotesk, Space_Mono } from "next/font/google";
import { getSettings } from "@/lib/content";
import { SITE } from "@/lib/seo";
import { cleanTheme, themeCss } from "@/lib/theme";
import "./site.css";
import "./extra.css";

// The two fonts from the design load early. The rest are only fetched when a page uses them.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--n-jakarta", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--n-inter", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--n-archivo", display: "swap", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--n-jetbrains", display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--n-manrope", display: "swap", preload: false });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--n-grotesk", display: "swap", preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--n-bricolage", display: "swap", preload: false });
const sora = Sora({ subsets: ["latin"], variable: "--n-sora", display: "swap", preload: false });
const dmsans = DM_Sans({ subsets: ["latin"], variable: "--n-dmsans", display: "swap", preload: false });
const outfit = Outfit({ subsets: ["latin"], variable: "--n-outfit", display: "swap", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--n-fraunces", display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--n-playfair", display: "swap", preload: false });
const plexmono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--n-plexmono", display: "swap", preload: false });
const spacemono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--n-spacemono", display: "swap", preload: false });
const FONT_VARS = [jakarta, inter, archivo, jetbrains, manrope, grotesk, bricolage, sora, dmsans, outfit, fraunces, playfair, plexmono, spacemono].map((f) => f.variable).join(" ");

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings();
  return { metadataBase: new URL(SITE), title: "Mahekgiri", icons: { icon: [{ url: "/favicon.ico", sizes: "32x32 48x48" }, { url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" }, verification: { google: seo.google || undefined, other: seo.bing ? { "msvalidate.01": seo.bing } : undefined } };
}
export async function generateViewport(): Promise<Viewport> {
  const t = cleanTheme((await getSettings()).theme);
  return { themeColor: t.mode === "light" ? t.paper : t.ink, width: "device-width", initialScale: 1 };
}

export default async function Root({ children }: { children: React.ReactNode }) {
  const t = cleanTheme((await getSettings()).theme);
  return (
    <html lang="en" data-motion={t.motion} data-scroll-behavior="smooth" data-mode={t.mode} className={`${t.mode === "light" ? "light" : "dark"} ${FONT_VARS}`} suppressHydrationWarning>
      <head><style id="theme" dangerouslySetInnerHTML={{ __html: themeCss(t) }} /></head>
      <body>{children}</body>
    </html>
  );
}
