import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://linkmural.com",
  ),
  title: { default: "linkmural", template: "%s · linkmural" },
  description: "A página de links do seu negócio, pronta em 3 minutos.",
  // Meta (Facebook) Business domain verification.
  other: {
    "facebook-domain-verification": "dm396mu9qg0f3pqfb6yzycaz8gkx7k",
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F7F8",
};

// Fonts are set per section: (site)/layout.tsx for the panel and marketing,
// the style font for public pages (src/lib/public-fonts.ts). Google Tag Manager
// also lives in (site)/layout.tsx: customer pages load no third-party tracking.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
