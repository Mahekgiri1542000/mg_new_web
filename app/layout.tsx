import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { getSettings } from "@/lib/content";
import { HUES } from "@/lib/settings";
import { SITE } from "@/lib/seo";
import "./site.css";
import "./extra.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--f-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings();
  return { metadataBase: new URL(SITE), title: "Mahek Giri", icons: { icon: "/icon.svg" }, verification: { google: seo.google || undefined, other: seo.bing ? { "msvalidate.01": seo.bing } : undefined } };
}
export const viewport: Viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };

export default async function Root({ children }: { children: React.ReactNode }) {
  const { look } = await getSettings(), h = HUES[look.accent] ?? HUES.Orange;
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`dark ${sans.variable} ${mono.variable}`} suppressHydrationWarning style={{ "--hv": h.hv, "--hk": h.hk, "--hw": h.hw, "--turn": h.turn } as React.CSSProperties}>
      <body>{children}</body>
    </html>
  );
}
