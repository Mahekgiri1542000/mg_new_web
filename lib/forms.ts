/** Forms are data: the admin edits this list, the site draws it and the server checks answers against it. */
export const FIELD_KINDS = [["text", "Short text"], ["area", "Long text"], ["email", "Email"], ["phone", "Phone"], ["url", "Web address"], ["number", "Number"], ["date", "Date"], ["select", "Dropdown"], ["choice", "Buttons, pick one"], ["multi", "Buttons, pick any"], ["check", "Tick box"]] as const;
export type FieldKind = (typeof FIELD_KINDS)[number][0];
export type FormField = { id: string; label: string; kind: FieldKind; required: boolean; placeholder: string; options: string[]; step: 1 | 2 | 3 };
export type FormDef = { id: string; name: string; button: string; done: string; fields: FormField[] };
export const HAS_OPTIONS = ["select", "choice", "multi"];
/** These two have their own place in the design, so they can be edited but not deleted. */
export const FIXED: Record<string, string> = { ticket: "Contact ticket on the home page", brief: "Three-step brief on the contact page" };
/** Fields the design knows by name, such as in the letter. They keep their kind; everything else about them can change. */
export const KNOWN = ["name", "email", "company", "kind", "message", "budget", "launch", "website", "design", "nda"];

const f = (id: string, label: string, kind: FieldKind, x: Partial<FormField> = {}): FormField => ({ id, label, kind, required: false, placeholder: "", options: [], step: 1, ...x });
export const newField = (): FormField => f(`c_${Math.random().toString(36).slice(2, 9)}`, "New field", "text", { step: 3 });
export const DEFAULT_FORMS: FormDef[] = [
  { id: "ticket", name: "Contact ticket", button: "$ send --now", done: "Sent. I'll reply within 1 working day.", fields: [
    f("name", "Name", "text", { required: true, placeholder: "Your name" }), f("email", "Email", "email", { required: true, placeholder: "you@company.com" }),
    f("phone", "Phone or WhatsApp", "phone", { required: true, placeholder: "+91 98765 43210" }),
    f("kind", "Type", "choice", { required: true, options: ["Custom theme / plugin", "Figma / PSD → WordPress", "Elementor / Divi build", "Custom CMS", "SaaS-based solution", "AI-based solution", "SEO & site speed", "Google Ads / Meta Ads", "GHL automation / integrations", "Ongoing maintenance"] }),
    f("message", "Message", "area", { required: true, placeholder: "Tell me about the project…" })] },
  { id: "brief", name: "Project brief", button: "Seal the envelope", done: "Sent. I'll reply within 1 working day.", fields: [
    f("kind", "What do you need?", "multi", { step: 1, required: true, options: ["Custom theme", "Plugin / integration", "Figma / PSD → WordPress", "Elementor / Divi", "Custom CMS", "SaaS-based solution", "AI-based solution", "Performance", "Technical SEO", "AEO / GEO", "GoHighLevel", "Google Ads", "Meta Ads", "Maintenance", "Something else"] }),
    f("budget", "Budget", "choice", { step: 2, required: true, options: ["not sure yet", "under $1k", "$1k to $3k", "$3k to $8k", "$8k or more"] }), f("launch", "When do you want to launch?", "choice", { step: 2, required: true, options: ["as soon as possible", "within a month", "in 1 to 3 months", "later, just exploring"] }),
    f("website", "Current website, optional", "url", { step: 2, placeholder: "https://" }), f("design", "Design link, optional", "url", { step: 2, placeholder: "Figma, Drive or Dropbox link" }),
    f("message", "What are you building?", "area", { step: 3, required: true, placeholder: "For example: a new site for my clinic, with online booking" }), f("name", "Your name", "text", { step: 3, required: true }), f("email", "Your email", "email", { step: 3, required: true, placeholder: "you@company.com" }),
    f("phone", "Phone or WhatsApp", "phone", { step: 3, required: true, placeholder: "+91 98765 43210" }), f("company", "Company, optional", "text", { step: 3 }), f("nda", "I need an NDA before sharing details", "check", { step: 3 })] },
];

const str = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
export function cleanForms(raw: unknown): FormDef[] {
  const seen = new Set<string>();
  const list = (Array.isArray(raw) ? raw : []).slice(0, 30).map((r: any): FormDef | null => {
    const id = str(r?.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, ""); if (!id || seen.has(id)) return null; seen.add(id);
    const ids = new Set<string>(), base = DEFAULT_FORMS.find((d) => d.id === id);
    const fields = (Array.isArray(r.fields) ? r.fields : []).slice(0, 40).map((x: any): FormField | null => {
      const fid = str(x?.id, 40).replace(/[^\w-]/g, ""); if (!fid || ids.has(fid)) return null; ids.add(fid);
      const known = base?.fields.find((b) => b.id === fid), kind = known?.kind ?? (FIELD_KINDS.some((k) => k[0] === x.kind) ? x.kind : "text"), step = Number(x.step);
      return { id: fid, label: str(x.label, 160) || known?.label || "Untitled", kind, required: x.required === true, placeholder: str(x.placeholder, 160), options: HAS_OPTIONS.includes(kind) ? [...new Set<string>((Array.isArray(x.options) ? x.options : []).map((o: unknown) => str(o, 100)).filter(Boolean))].slice(0, 40) : [], step: step === 1 || step === 2 ? step : 3 };
    }).filter(Boolean) as FormField[];
    if (base && !fields.some((x) => x.id === "email")) fields.push(base.fields.find((b) => b.id === "email")!);
    return { id, name: str(r.name, 80) || "Untitled form", button: str(r.button, 60) || "Send", done: str(r.done, 200) || "Sent. Thank you.", fields: fields.map((x) => (base && x.id === "email" ? { ...x, required: true } : x)) };
  }).filter(Boolean) as FormDef[];
  for (const d of DEFAULT_FORMS) if (!list.some((x) => x.id === d.id)) list.unshift(d);
  return list;
}

export type Answers = Record<string, string | string[] | boolean>;
export const blank = (d: FormDef): Answers => Object.fromEntries(d.fields.map((x) => [x.id, x.kind === "multi" ? [] : x.kind === "check" ? false : (x.kind === "choice" && KNOWN.includes(x.id)) || x.kind === "select" && x.required ? x.options[0] ?? "" : ""]));
/** Checks one answer. Used in the browser for quick help and on the server as the real check. */
export function fieldProblem(x: FormField, v: unknown): string {
  const L = x.label.replace(/, optional$/i, "").replace(/[?.:]$/, ""), s = typeof v === "string" ? v.trim() : "";
  if (x.kind === "check") return x.required && v !== true ? `Please tick “${L}”.` : "";
  if (x.kind === "multi") { const l = Array.isArray(v) ? v : []; return l.some((o) => !x.options.includes(o)) ? `Choose from the list for “${L}”.` : x.required && !l.length ? "Pick at least one." : ""; }
  if (!s) return !x.required ? "" : x.id === "name" ? "Add your name." : x.kind === "email" ? "Add an email like you@company.com." : x.kind === "phone" ? "Add a phone number like +91 98765 43210." : x.id === "message" ? "Add a line about the project." : `Please fill in “${L}”.`;
  if (s.length > (x.kind === "area" ? 5000 : 300)) return `“${L}” is too long.`;
  if ((x.kind === "select" || x.kind === "choice") && !x.options.includes(s)) return `Choose from the list for “${L}”.`;
  if (x.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return "Add an email like you@company.com.";
  if (x.kind === "phone" && !/^[+()\d][\d\s().-]{5,24}$/.test(s)) return "Add a phone number like +91 98765 43210.";
  if (x.kind === "number" && !Number.isFinite(Number(s))) return `“${L}” has to be a number.`;
  if (x.kind === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(s)) return `“${L}” has to be a date.`;
  return "";
}
