import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminNav } from "./admin-nav";
import { SignOut } from "./sign-out";

export const dynamic = "force-dynamic";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="a-shell">
      <aside className="a-side">
        <Link href="/admin" className="a-brand">
          <img src="/logo-rovani.png" alt="" width={36} height={36} />
          <span>Painel Rovani</span>
        </Link>
        <AdminNav />
        <div className="a-side-foot">
          <a href="/" target="_blank" rel="noopener" className="a-link">
            Ver o site <ExternalLink size={14} aria-hidden />
          </a>
          <p className="a-user" title={user.email ?? ""}>
            {user.email}
          </p>
          <SignOut />
        </div>
      </aside>
      <main className="a-main">{children}</main>
    </div>
  );
}
