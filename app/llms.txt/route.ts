import { llms } from "@/lib/llms";
export const dynamic = "force-dynamic";
export const GET = async () => new Response(await llms(false), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=600" } });
