import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Root proxy (formerly middleware in Next.js < 16).
 * Runs on every request matched by `config.matcher` below.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets:
     *   - _next/static (build assets)
     *   - _next/image (image optimization)
     *   - favicon.ico
     *   - public files (extensions in the negative-lookahead)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
