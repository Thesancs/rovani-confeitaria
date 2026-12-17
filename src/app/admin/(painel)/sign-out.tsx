"use client";
import { LogOut } from "lucide-react";
import { browserClient } from "@/lib/supabase/browser";

export function SignOut() {
  return (
    <button
      type="button"
      className="a-link a-signout"
      onClick={async () => {
        await browserClient().auth.signOut();
        window.location.href = "/admin/login";
      }}
    >
      <LogOut size={14} aria-hidden /> Sair
    </button>
  );
}
