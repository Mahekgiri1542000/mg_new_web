import { getSettings } from "@/lib/content";
import { SITE } from "@/lib/seo";
export const dynamic = "force-dynamic";
/** Tells security researchers how to report a problem (RFC 9116). */
export async function GET() {
  const { business } = await getSettings();
  return new Response(`Contact: mailto:${business.email}\nExpires: ${new Date(Date.now() + 180 * 864e5).toISOString()}\nPreferred-Languages: en\nCanonical: ${SITE}/.well-known/security.txt\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
