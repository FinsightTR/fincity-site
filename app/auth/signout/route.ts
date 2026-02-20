// app/auth/signout/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/** Oturumu sonlandırır ve /login'e yönlendirir. */
export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/login", req.url));
  const store = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return store.getAll();
        },
        setAll(list) {
          for (const { name, value, options } of list) {
            res.cookies.set({ name, value, ...options });
          }
        },
      },
    }
  );

  await supabase.auth.signOut();
  return res;
}
