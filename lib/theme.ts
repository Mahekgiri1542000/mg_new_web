/** The whole look of the site comes from three colours, three fonts and a few switches. */
export type Theme = { ink: string; paper: string; accent: string; body: string; head: string; label: string; mono: string; corners: "square" | "soft" | "round"; edges: "flat" | "raised"; bands: "strong" | "soft"; motion: "full" | "calm"; mode: "dark" | "light" | "auto" };
export type Palette = { name: string; ink: string; paper: string; accent: string };
export const DEFAULT_THEME: Theme = { ink: "#000000", paper: "#FFFFFF", accent: "#F96300", body: "inter", head: "jakarta", label: "same", mono: "jetbrains", corners: "square", edges: "raised", bands: "strong", motion: "full", mode: "dark" };

export const PALETTES: Palette[] = [
  { name: "Black and orange", ink: "#000000", paper: "#FFFFFF", accent: "#F96300" },
  { name: "Sand and orange", ink: "#2A241F", paper: "#E6DED1", accent: "#F96300" },
  { name: "Sand and amber", ink: "#2B2520", paper: "#E3DCD0", accent: "#EDA800" },
  { name: "Midnight and blue", ink: "#060B1F", paper: "#F5F7FF", accent: "#3D7BFF" },
  { name: "Forest and lime", ink: "#07160F", paper: "#F3F8EF", accent: "#7BD13B" },
  { name: "Plum and pink", ink: "#1A0820", paper: "#FFF5FB", accent: "#F0388B" },
  { name: "Espresso and gold", ink: "#1A110B", paper: "#FBF5EC", accent: "#E0A100" },
  { name: "Navy and coral", ink: "#0B1830", paper: "#FFF8F3", accent: "#FF6B4A" },
  { name: "Charcoal and mint", ink: "#101617", paper: "#F2F8F7", accent: "#14B89A" },
  { name: "Ink and violet", ink: "#0D0A1C", paper: "#F7F5FF", accent: "#8D4EFA" },
  { name: "Burgundy and peach", ink: "#230A10", paper: "#FFF6F1", accent: "#F2764B" },
  { name: "Slate and sky", ink: "#0F172A", paper: "#F8FAFC", accent: "#38BDF8" },
  { name: "Black and red", ink: "#000000", paper: "#FFFFFF", accent: "#E5252A" },
  { name: "Black and yellow", ink: "#000000", paper: "#FFFFFF", accent: "#FFD400" },
];
/** Every font is served from this site. Only the chosen ones are downloaded by visitors. */
export const FONTS: { id: string; name: string; note: string; css: string }[] = [
  { id: "jakarta", name: "Plus Jakarta Sans", note: "From the design. Best for headings.", css: "var(--n-jakarta)" },
  { id: "inter", name: "Inter", note: "From the design. Very readable.", css: "var(--n-inter)" },
  { id: "archivo", name: "Archivo", note: "Wide and bold.", css: "var(--n-archivo)" },
  { id: "manrope", name: "Manrope", note: "Modern and friendly.", css: "var(--n-manrope)" },
  { id: "grotesk", name: "Space Grotesk", note: "Technical, with character.", css: "var(--n-grotesk)" },
  { id: "bricolage", name: "Bricolage Grotesque", note: "Expressive headings.", css: "var(--n-bricolage)" },
  { id: "sora", name: "Sora", note: "Clean and geometric.", css: "var(--n-sora)" },
  { id: "dmsans", name: "DM Sans", note: "Soft and simple.", css: "var(--n-dmsans)" },
  { id: "outfit", name: "Outfit", note: "Round and light.", css: "var(--n-outfit)" },
  { id: "fraunces", name: "Fraunces", note: "Warm serif for headings.", css: "var(--n-fraunces)" },
  { id: "playfair", name: "Playfair Display", note: "Classic serif for headings.", css: "var(--n-playfair)" },
];
export const MONOS = [
  { id: "jetbrains", name: "JetBrains Mono", css: "var(--n-jetbrains)" },
  { id: "plexmono", name: "IBM Plex Mono", css: "var(--n-plexmono)" },
  { id: "spacemono", name: "Space Mono", css: "var(--n-spacemono)" },
];
/** Menus and small labels. */
export const LABELS = [{ id: "same", name: "Same as text", css: "" }, ...MONOS];
/** Wide fonts get a slightly smaller hero so the longest line still fits. */
const HERO: Record<string, number> = { archivo: 0.97, sora: 0.96 };

const HEX = /^#[0-9a-f]{6}$/i;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("").toUpperCase();
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v * t + y[i] * (1 - t))); };
const lum = (h: string) => { const c = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Moves a colour toward `to` until it can be read on `on`. */
const readable = (c: string, on: string, to: string, min: number) => { for (let t = 1; t >= 0; t -= 0.04) { const x = mix(c, to, t); if (contrast(x, on) >= min) return x; } return to; };
const hue = (h: string) => { const [r, g, b] = rgb(h).map((v) => v / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (d < 0.08) return null; const k = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (k * 60 + 360) % 360; };

export function cleanTheme(v: any): Theme {
  const pick = <T extends string>(x: unknown, ok: readonly string[], or: T) => (ok.includes(x as string) ? (x as T) : or), D = DEFAULT_THEME, col = (x: unknown, or: string) => (HEX.test(String(x)) ? String(x).toUpperCase() : or), F = FONTS.map((f) => f.id);
  return { ink: col(v?.ink, D.ink), paper: col(v?.paper, D.paper), accent: col(v?.accent, D.accent), body: pick(v?.body, F, D.body), head: pick(v?.head, F, D.head), label: pick(v?.label, LABELS.map((m) => m.id), D.label), mono: pick(v?.mono, MONOS.map((m) => m.id), D.mono), corners: pick(v?.corners, ["square", "soft", "round"], D.corners), edges: pick(v?.edges, ["flat", "raised"], D.edges), bands: pick(v?.bands, ["strong", "soft"], D.bands), motion: pick(v?.motion, ["full", "calm"], D.motion), mode: pick(v?.mode, ["dark", "light", "auto"], D.mode) };
}
/** Returns a problem to show, or an empty string. */
export function themeProblem(t: Theme) {
  if (lum(t.ink) > lum(t.paper)) return "The dark colour has to be darker than the light colour. Swap them.";
  if (contrast(t.ink, t.paper) < 7) return "The dark and light colours are too close, so text would be hard to read.";
  if (contrast(t.accent, t.ink) < 1.6 && contrast(t.accent, t.paper) < 1.6) return "The accent is too close to the other colours to stand out.";
  return "";
}

type Vars = Record<string, string>;
export function themeVars(t: Theme): { shared: Vars; dark: Vars; light: Vars } {
  const { ink, paper, accent } = t, onDark = contrast(accent, "#000000") >= contrast(accent, "#FFFFFF"), on = onDark ? "#000000" : "#FFFFFF", on2 = onDark ? "#FFFFFF" : "#000000";
  const original = accent === "#F96300" && ink === "#000000" && paper === "#FFFFFF";
  const hk = original ? "#FF7A1F" : readable(accent, ink, paper, 5), hw = original ? "#BF4600" : readable(accent, paper, ink, 4.8), h = hue(accent);
  const f = (id: string) => FONTS.find((x) => x.id === id)!.css, sans = f(t.body);
  return {
    shared: { "--ink": ink, "--paper": paper, "--hv": accent, "--he": original ? "#A63C00" : mix(accent, "#000000", 0.66), "--hk": hk, "--hw": hw, "--on": on, "--on2": on2, "--turn": `${h === null ? 0 : Math.round(h - 24)}deg`, "--rad": { square: "0px", soft: "10px", round: "999px" }[t.corners], "--rad2": { square: "0px", soft: "10px", round: "20px" }[t.corners], "--f-sans": sans, "--f-head": f(t.head), "--f-mono": MONOS.find((x) => x.id === t.mono)!.css, "--f-label": LABELS.find((x) => x.id === t.label)!.css || sans, "--str": t.head === "archivo" ? "108%" : "100%", "--hs": String(HERO[t.head] ?? 1) },
    dark: { "--ed": mix(paper, ink, 0.55), "--bg": ink, "--fg": paper, "--mut": mix(paper, ink, 0.741), "--line": mix(paper, ink, 0.2), "--ht": hk, "--hh": hw, "--soft": mix(paper, ink, 0.078), "--ob": accent, "--ot": on, "--fb": accent, "--ft": contrast(accent, paper) >= 3 ? paper : on, "--sb": ink, "--st": hk },
    light: { "--ed": mix(ink, paper, 0.58), "--bg": paper, "--fg": ink, "--mut": mix(ink, paper, 0.71), "--line": mix(ink, paper, 0.149), "--ht": hw, "--hh": hk, "--soft": t.bands === "soft" && paper !== "#FFFFFF" ? mix("#FFFFFF", paper, 0.5) : mix(ink, paper, 0.047), "--ob": ink, "--ot": hk, "--fb": accent, "--ft": contrast(accent, ink) >= 3 ? ink : on, "--sb": accent, "--st": on },
  };
}
const css = (v: Vars) => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
/** Built only from checked colours and known names, so it is safe to place in the page. */
export function themeCss(t: Theme) {
  const v = themeVars(t);
  return `html{${css(v.shared)}}.dark,.light .inv{${css(v.dark)}}.light,.dark .inv{${css(v.light)}}`
    + (t.corners === "square" ? "" : ".pg .btn,.pg .b,.pg .ab1,.pg .rlk,.pg .hx-cta,.pg .tabs button,.pg .tps button{border-radius:var(--rad)}.pg :is(.card,.tg button,.lc2 button,.cdb,.nte,.ck2,.sa,.fig img,.im,.cv2,.ag,.pk,.fl,.sb0,.sim,.sc,.dm,.bf,.cw a,.rs a,.ntx>div,.hx-p,.chp,.shc){border-radius:var(--rad2)}.pg :is(.ag,.pk,.sb0,.sim,.bf,.shc){overflow:clip}.pg .tg,.pg .lc2{gap:6px}")
    // Soft: every second section is a gentle shade of the page instead of the opposite colour. Panels inside keep their contrast.
    + (t.bands === "strong" ? "" : `.light section.inv{${css({ ...v.light, "--bg": mix("#FFFFFF", t.paper, 0.32), "--soft": mix("#FFFFFF", t.paper, 0.72) })}}.dark section.inv{${css({ ...v.dark, "--bg": mix(t.paper, t.ink, 0.05), "--soft": mix(t.paper, t.ink, 0.12) })}}.light section.inv .inv{${css(v.dark)}}.dark section.inv .inv{${css(v.light)}}`)
    + (t.edges === "flat" ? "" : ".pg .btn:not(.ln){box-shadow:0 6px 0 var(--ed);margin-bottom:6px;transition:background-color .18s,color .18s,box-shadow .12s,transform .12s}.pg .btn:not(.ln):hover{box-shadow:0 8px 0 var(--he);transform:translateY(-2px)}.pg .btn:not(.ln):active{box-shadow:0 1px 0 var(--he);transform:translateY(5px)}.pg .btn.ln{margin-bottom:6px}.pg .btn.ln:active{transform:translateY(3px)}.pg a.card{transition:background-color .18s,color .18s,box-shadow .22s,translate .22s}.pg a.card:hover{box-shadow:0 10px 0 var(--hv);translate:0 -10px}.pg a.card:active{box-shadow:0 2px 0 var(--hv);translate:0 -2px}:is(.adm,.gatep) .ab1.on:not(.skip){box-shadow:0 4px 0 var(--ed);margin-bottom:4px;transition:background-color .18s,color .18s,box-shadow .12s,transform .12s}:is(.adm,.gatep) .ab1.on:not(.skip):hover{box-shadow:0 5px 0 var(--he);transform:translateY(-1px)}:is(.adm,.gatep) .ab1.on:not(.skip):active{box-shadow:0 1px 0 var(--he);transform:translateY(3px)}@media (prefers-reduced-motion:reduce){.pg .btn,.pg a.card,.pg .ab1{transition:none!important}}")
    + (t.motion === "calm" ? ".pg *{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}" : "");
}
