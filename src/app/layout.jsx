import "./globals.css";
import "yet-another-react-lightbox/styles.css";

import { SpeedInsights } from "@vercel/speed-insights/next";
import { Manrope } from "next/font/google";
import { cookies } from "next/headers";
import NextTopLoader from "nextjs-toploader";
import { Suspense } from "react";

import { localeCookieName, parseLocale } from "@/lib/locale";

import SiteShell from "./frame";

const manRope = Manrope({
  variable: "--font-manrope",
  weight: "variable",
  subsets: ["latin", "latin-ext", "vietnamese"],
});

export const metadata = {
  applicationName: "GalleryNext",
  title: "GalleryNext — Your image collection",
  description: "A simple gallery for adding, browsing, and managing your images.",
  keywords: ["GalleryNext", "image gallery", "photo collection"],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "GalleryNext",
    title: "GalleryNext — Your image collection",
    description: "A simple gallery for adding, browsing, and managing your images.",
    locale: "en_US",
    alternateLocale: ["vi_VN"],
  },
  twitter: {
    card: "summary",
    title: "GalleryNext — Your image collection",
    description: "A simple gallery for adding, browsing, and managing your images.",
  },
  other: {
    google: "notranslate",
    rating: "adult",
  },
};

async function LocaleContent({ children }) {
  const cookieStore = await cookies();
  const locale = parseLocale(cookieStore.get(localeCookieName)?.value) ?? "en";

  return (
    <html lang={locale} className={`dark ${manRope.variable}`}>
      <body>
        <NextTopLoader
          color="#fafafa"
          showSpinner={false}
          crawl
          initialPosition={0}
          shadow="0 0 10px #fafafa, 0 0 5px #fafafa"
        />
        <SiteShell initialLocale={locale}>{children}</SiteShell>
        <SpeedInsights />
      </body>
    </html>
  );
}

export default function RootLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <LocaleContent>{children}</LocaleContent>
    </Suspense>
  );
}
