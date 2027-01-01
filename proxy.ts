import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, GATE_DAYS, adminPath, gateOpen, gateValue } from "@/lib/gate";

/** Addresses only attackers and bots ask for. They get a tiny answer and never reach the site. */
const PROBE = /(^|\/)(\.(?!well-known\/)|wp-(admin|login|content|includes|json)|xmlrpc|phpmyadmin|cgi-bin|vendor\/)|\.(php\d?|aspx?|jsp|env|sql|bak|ini|log|ya?ml|sh)$/i;
const plain = (text: string, status: number) => new NextResponse(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });

/** A visitor sends a few small requests a minute. More, or huge ones, are turned away before they cost anything. */
const PER_MINUTE = 90, BIGGEST = 200_000, sent = new Map<string, number>(); let minute = 0;
function tooMuch(req: NextRequest) {
  const now = Math.floor(Date.now() / 6e4); if (now !== minute) { minute = now; sent.clear(); }
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "", n = (sent.get(ip) ?? 0) + 1;
  if (sent.size < 50_000 || sent.has(ip)) sent.set(ip, n);
  return n > PER_MINUTE;
}
/** Some requests do not say how big they are, so those are counted. */
async function tooBig(req: NextRequest) {
  const said = req.headers.get("content-length");
  if (said !== null) return !(Number(said) <= BIGGEST);
  if (!req.body) return false;
  const r = req.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) return false; if ((n += value.byteLength) > BIGGEST) { r.cancel().catch(() => {}); return true; } }
}

/**
 * Admin pages render per request, so they get a strict Content Security Policy with a one-time
 * nonce. Public pages are cached for speed, so a nonce is not possible there; they still block
 * every outside script, frame, form target and plugin.
 */
export async function proxy(req: NextRequest) {
  // Next.js's own files are only ever read. Anything else sent there is an attempt to get past the limits below.
  if (/^\/_next\/(static|image)(\/|$)/.test(req.nextUrl.pathname)) return req.method === "GET" || req.method === "HEAD" ? NextResponse.next() : plain("Not allowed", 405);
  let path: string;
  try { path = decodeURIComponent(req.nextUrl.pathname); } catch { return plain("Bad request", 400); }
  // One address for the whole site, so search engines do not see every page twice.
  const main = process.env.SITE_URL?.replace(/\/+$/, ""), host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").toLowerCase();
  if (main && host === `www.${new URL(main).host}` && (req.method === "GET" || req.method === "HEAD")) return NextResponse.redirect(main + req.nextUrl.pathname.replace(/^\/{2,}/, "/") + req.nextUrl.search, 308);
  if (path.length > 300 || path.split("/").length > 9 || PROBE.test(path)) return plain("Not found", 404);

  const secret = adminPath();
  if (secret && path.replace(/\/+$/, "") === `/${secret}`) {
    const res = NextResponse.redirect(new URL("/admin/login/", publicUrl(req)), 303);
    res.cookies.set(GATE_COOKIE, gateValue(), { httpOnly: true, secure: GATE_COOKIE.startsWith("__Host-"), sameSite: "lax", path: "/", maxAge: GATE_DAYS * 86400 });
    res.headers.set("Cache-Control", "no-store"); res.headers.set("X-Robots-Tag", "noindex, nofollow"); res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  }
  const admin = /^\/admin(\/|$)/i.test(path);
  const shut = admin && !gateOpen(req.cookies.get(GATE_COOKIE)?.value);

  if (!["GET", "HEAD", "POST", "OPTIONS"].includes(req.method)) return plain("Not allowed", 405);
  if (req.method === "POST" && !admin) {
    if (tooMuch(req)) return plain("Too many requests. Try again in a minute.", 429);
    if (await tooBig(req)) return plain("Too large", 413);
  }

  const dev = process.env.NODE_ENV !== "production", nonce = btoa(crypto.randomUUID());
  const script = admin && !shut
    ? `'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`
    : `'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`;
  const csp = [
    "default-src 'self'", `script-src ${script}`, "script-src-attr 'none'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`, "object-src 'none'", "frame-src 'none'", "worker-src 'self'", "manifest-src 'self'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join("; ");
  // The same page and the same script rules as any other missing address.
  if (shut) return NextResponse.rewrite(new URL("/page-not-found/", req.url), { headers: { "Cache-Control": "no-store", "Content-Security-Policy": csp } });
  const h = new Headers(req.headers);
  if (admin) { h.set("x-nonce", nonce); h.set("content-security-policy", csp); }
  const res = NextResponse.next({ request: { headers: h } });
  res.headers.set("Content-Security-Policy", csp);
  if (admin) { res.headers.set("X-Robots-Tag", "noindex, nofollow"); res.headers.set("Cache-Control", "no-store"); res.headers.set("Referrer-Policy", "same-origin"); }
  return res;
}
/** Behind a host's proxy the app sees an internal address, so the redirect uses the one the visitor typed. */
function publicUrl(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  return host ? `${(req.headers.get("x-forwarded-proto") || req.nextUrl.protocol).replace(/:$/, "").split(",")[0]}://${host}` : req.url;
}

// There is no matcher on purpose: an address that skips this file also skips its limits, and actions can be sent to any address.
