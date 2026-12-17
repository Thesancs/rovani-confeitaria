import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/figtree/index.css";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Rovani Confeitaria | Doces artesanais em Paulínia",
  description:
    "Brownie Burger, cones trufados, pão de mel, palha italiana e kits para festa, empresa e revenda. Encomende pelo site e finalize no WhatsApp.",
  icons: { icon: "/logo-rovani.png", apple: "/logo-rovani.png" },
  openGraph: {
    title: "Rovani Confeitaria",
    description: "Amor em cada pedacinho. Doces artesanais sob encomenda em Paulínia, SP.",
    images: ["/fotos/brownie-burger.webp"],
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#fff6f2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
