import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fraude — talk an AI out of its secrets",
  description: "Talk an AI into something it was told never to say. Then learn why it worked.",
  openGraph: {
    title: "Fraude",
    description: "Talk an AI into something it was told never to say.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#f8f8f6",
};

// Deliberately no global nav here: the play screens are h-dvh, and a persistent
// header above them would push the composer off the bottom of a phone. Marketing
// and content pages opt into <Header/> from app/_site instead.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
