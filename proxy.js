import { refreshSession } from "./lib/supabase/proxy";

export async function proxy(request) {
  return refreshSession(request);
}

export const config = { matcher: ["/admin/:path*"] };
