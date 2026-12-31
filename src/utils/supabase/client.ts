import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";
import { cookieDomain } from "@/lib/redirect";

/** Cliente Supabase para Client Components ("use client"). */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookieOptions: { domain: cookieDomain() } },
  );
}
