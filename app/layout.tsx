import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { SITE, SITE_URL } from "@/lib/site";
import { SmoothScroll } from "@/lib/smooth-scroll";
import { COMPACT_QUERY } from "@/lib/useCompact";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE_URL }],
  creator: SITE.name,
  keywords: [
    "full-stack developer",
    "Next.js",
    "Supabase",
    "TypeScript",
    "Bangkok",
    "portfolio",
    "Kai-Flo",
    "KaYo Devs",
  ],
  alternates: { canonical: "/" },
  // The card image is app/opengraph-image.png (see scripts/capture-og.ts).
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F2F0EC",
  colorScheme: "light",
  // Lets the page run under the notch and home bar; the compact layout pads
  // for them with env(safe-area-inset-*).
  viewportFit: "cover",
};

/**
 * Runs while the HTML is parsed, before the first paint: marks the page as
 * compact (phone, portrait tablet) so globals.css can keep the wide layout,
 * which the server renders, out of sight until React has swapped it.
 */
const COMPACT_SCRIPT = `try{if(matchMedia(${JSON.stringify(COMPACT_QUERY)}).matches)document.documentElement.dataset.compact="1"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      // The inline script below sets data-compact before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: COMPACT_SCRIPT }} />
      </head>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
