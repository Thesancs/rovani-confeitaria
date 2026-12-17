import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "../fonts/bricolage-grotesque-latin.woff2",
  variable: "--font-sans",
  weight: "200 800",
  display: "swap",
  preload: true,
});

const script = localFont({
  src: "../fonts/yellowtail-400-latin.woff2",
  variable: "--font-script",
  weight: "400",
  display: "swap",
  preload: true,
});

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Rovani Confeitaria · Cardápio e encomendas em Paulínia",
  description:
    "Brownie Burger, cone trufado, pão de mel, palha italiana cravejada e kits pra festa e empresa. Escolhe na vitrine e manda o pedido pronto no WhatsApp da Rovani.",
  icons: { icon: "/logo-rovani.png", apple: "/logo-rovani.png" },
  openGraph: {
    title: "Rovani Confeitaria",
    description: "Amor em cada pedacinho. Escolhe na vitrine e manda no Zap.",
    images: ["/fotos/brownie-burger.webp"],
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#7b2236", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
