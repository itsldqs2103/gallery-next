import { Suspense } from "react";
import { cookies } from "next/headers";
import { Manrope } from "next/font/google";
import { localeCookieName, parseLocale } from "@/lib/locale-cookie";
import { TooltipProvider } from "@/components/ui/tooltip";
import SiteShell from "./site-shell";
import "./globals.css";
import "yet-another-react-lightbox/styles.css";

const manRope = Manrope({
  variable: "--font-manrope",
  weight: "variable",
  subsets: ["latin", "latin-ext", "vietnamese"],
});

export const metadata = {
  applicationName: "GalleryNext",
  title: "GalleryNext — Your image collection",
  description:
    "A simple gallery for adding, browsing, and managing your images.",
  keywords: ["GalleryNext", "image gallery", "photo collection"],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "GalleryNext",
    title: "GalleryNext — Your image collection",
    description:
      "A simple gallery for adding, browsing, and managing your images.",
    locale: "en_US",
    alternateLocale: ["vi_VN"],
  },
  twitter: {
    card: "summary",
    title: "GalleryNext — Your image collection",
    description:
      "A simple gallery for adding, browsing, and managing your images.",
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
        <TooltipProvider>
          <SiteShell initialLocale={locale}>{children}</SiteShell>
        </TooltipProvider>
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
