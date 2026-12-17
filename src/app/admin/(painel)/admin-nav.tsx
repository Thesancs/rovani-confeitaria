"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Cookie, ReceiptText } from "lucide-react";

const items = [
  { href: "/admin", label: "Conversão", icon: BarChart3 },
  { href: "/admin/pedidos", label: "Pedidos", icon: ReceiptText },
  { href: "/admin/produtos", label: "Produtos", icon: Cookie },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="a-nav" aria-label="Painel">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            <Icon size={18} strokeWidth={1.75} aria-hidden /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
