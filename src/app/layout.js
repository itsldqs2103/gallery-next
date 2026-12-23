import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Manrope } from "next/font/google";
import { localeCookieName, parseLocale } from "@/lib/locale-cookie";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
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

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${manRope.variable}`}>
      <body>
        <TooltipProvider>
          <Suspense fallback={<SiteShellFallback />}>
            <LocalizedSiteShell>{children}</LocalizedSiteShell>
          </Suspense>
        </TooltipProvider>
      </body>
    </html>
  );
}

async function LocalizedSiteShell({ children }) {
  await connection();
  const cookieStore = await cookies();
  const locale = parseLocale(cookieStore.get(localeCookieName)?.value) ?? "en";
  return <SiteShell initialLocale={locale}>{children}</SiteShell>;
}

function SiteShellFallback() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-6xl justify-end px-4 pb-3 pt-6 sm:px-6 sm:pb-4 sm:pt-8">
        <Skeleton className="h-9 w-28 rounded-full bg-muted/50" />
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-8 sm:px-6">
        <Skeleton className="min-h-72 w-full flex-1 rounded-2xl" />
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-border/50 px-4 py-4 text-center sm:px-6">
        <Skeleton className="h-3 w-9 rounded-md" />
        <Skeleton className="h-3 w-20 rounded-md" />
        <Skeleton className="mx-1 h-3 w-1 rounded-md" />
        <Skeleton className="h-3 w-12 rounded-md" />
        <Skeleton className="mx-1 h-3 w-1 rounded-md" />
        <Skeleton className="h-3 w-14 rounded-md" />
      </div>
    </div>
  );
}
