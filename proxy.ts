import { NextResponse, type NextRequest } from "next/server";

/**
 * Content Security Policy.
 * Admin pages render per request, so they get a strict policy with a one-time nonce.
 * Public pages are cached for speed, so a nonce is not possible there; they still block
 * every outside script, frame, form target and plugin.
 */
export function proxy(req: NextRequest) {
  try { decodeURIComponent(req.nextUrl.pathname); } catch { return new NextResponse("Bad request", { status: 400 }); }
  const admin = req.nextUrl.pathname.startsWith("/admin");
  const dev = process.env.NODE_ENV !== "production";
  const nonce = btoa(crypto.randomUUID());
  const script = admin
    ? `'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`
    : `'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`;
  const csp = [
    "default-src 'self'",
    `script-src ${script}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const h = new Headers(req.headers);
  if (admin) {
    h.set("x-nonce", nonce);
    h.set("content-security-policy", csp);
  }
  const res = NextResponse.next({ request: { headers: h } });
  res.headers.set("Content-Security-Policy", csp);
  if (admin) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|art/|media/|favicon).*)"] };
