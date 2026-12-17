import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";

export async function authClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components não podem gravar cookies; o middleware renova a sessão.
        }
      },
    },
  });
}

/** O papel vem de app_metadata (só o dono do projeto altera). Nunca de user_metadata. */
export function isAdmin(user: User | null | undefined) {
  return Boolean(user && user.email_confirmed_at && user.app_metadata?.role === "admin");
}

export async function requireAdmin() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error("Supabase não configurado.");
  }
  const supabase = await authClient();
  const { data } = await supabase.auth.getUser();
  if (!isAdmin(data.user)) throw new Error("Acesso negado.");
  return data.user!;
}
