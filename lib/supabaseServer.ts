// lib/supabaseServer.ts
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Server tarafında Supabase client. Cookie YAZMAZ (no-op).
 * Route handler içinde cookie yazacaksan yanıt nesnesi üzerinden setAll kullan.
 */
export async function getSupabaseServer() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return store.getAll();
        },
        setAll() {
          // no-op: sayfa/route handler dışında yanıt nesnesi yok
        },
      },
    }
  );
}
