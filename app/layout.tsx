import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import "./globals.css";

const headingFont = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-baloo",
  display: "swap",
});

const bodyFont = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fraude: talk an AI out of its secrets",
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
  themeColor: "#080808",
};

// Deliberately no global nav here: the play screens are h-dvh, and a persistent
// header above them would push the composer off the bottom of a phone. Marketing
// and content pages opt into <Header/> from app/_site instead.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
