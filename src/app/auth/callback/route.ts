import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

/** Only allow same-origin relative redirects (prevents open redirects). */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/fr/dashboard";
  }
  return value;
}

/**
 * Supabase email links (sign-up confirmation, password recovery) land here
 * with a one-time `code` that is exchanged for a session cookie.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  const supabase = await getServerSupabase();
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  const locale = next.split("/")[1] || "fr";
  return NextResponse.redirect(new URL(`/${locale}/login?error=link`, origin));
}
