import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Refresh session — required to keep cookies alive
  const { data: { user } } = await supabase.auth.getUser();

  // ── No session ──────────────────────────────────────────────────────────────
  // Public routes that don't need a session
  const publicPaths = ["/login", "/auth/callback"];
  if (!user && !publicPaths.includes(pathname)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // ── Has session ─────────────────────────────────────────────────────────────
  if (user) {
    // Don't re-check DB for every static asset — only route-level paths
    if (pathname === "/login") {
      // Already logged in — figure out where to send them
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_done")
        .eq("id", user.id)
        .single();

      return NextResponse.redirect(
        new URL(profile?.onboarding_done ? "/dashboard" : "/onboarding", request.url)
      );
    }

    if (pathname === "/") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_done")
        .eq("id", user.id)
        .single();

      return NextResponse.redirect(
        new URL(profile?.onboarding_done ? "/dashboard" : "/onboarding", request.url)
      );
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Run on all routes except Next.js internals and static files
    "/((?!_next/static|_next/image|favicon.ico|icon-.*\\.png|manifest\\.json).*)",
  ],
};
