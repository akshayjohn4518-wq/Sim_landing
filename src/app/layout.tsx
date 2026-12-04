import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { site } from "@/config/site";
import { SITE_URL } from "@/lib/site-url";
import { themeInitScript } from "@/hooks/useTheme";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-inter-tight",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-jetbrains",
  display: "swap",
});


/** Structured data: the product and its parent company. Claims only what the page states. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SIMULACRUM",
  description: site.description,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web browser",
  url: SITE_URL,
  creator: { "@type": "Organization", name: site.parent },
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "SIMULACRUM — Don't just learn the future. Experience it.",
  description: site.description,
  alternates: { canonical: "/" },
  applicationName: "SIMULACRUM",
  creator: site.parent,
  publisher: site.parent,
  icons: { icon: "/logo/simulacrum-mark.svg" },
  openGraph: {
    title: "SIMULACRUM",
    description: site.description,
    type: "website",
    url: "/",
    siteName: "SIMULACRUM",
  },
  twitter: { card: "summary_large_image", title: "SIMULACRUM", description: site.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E9E3D8" },
    { media: "(prefers-color-scheme: dark)", color: "#110E0C" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${inter.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
