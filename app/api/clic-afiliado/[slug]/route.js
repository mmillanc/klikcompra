import { isClickProductSlug, prefersPrivacy } from "../../../../lib/affiliate-clicks";
import { publicClient } from "../../../../lib/public-catalog";

const noContent = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request, { params }) {
  const { slug } = await params;
  if (!isClickProductSlug(slug)) return new Response(null, { status: 400 });
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (prefersPrivacy(request.headers.get("sec-gpc") === "1", request.headers.get("dnt"))) return noContent();

  try {
    const supabase = publicClient();
    if (supabase) await supabase.rpc("record_affiliate_click", { p_slug: slug });
  } catch {
    // Measurement is optional and must not interfere with the external link.
  }
  return noContent();
}
