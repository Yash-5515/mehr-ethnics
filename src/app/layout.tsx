import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";
import { ShopProvider } from "@/components/providers/ShopProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BagDrawer } from "@/components/layout/BagDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { Toast } from "@/components/layout/Toast";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { readDB } from "@/lib/db";
import { categoryTree } from "@/lib/catalog";
import { getSessionUser } from "@/lib/auth";

const serif = localFont({
  src: [
    { path: "../fonts/CormorantGaramond-normal.woff2", weight: "300 600", style: "normal" },
    { path: "../fonts/CormorantGaramond-italic.woff2", weight: "300 600", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const sans = localFont({
  src: [{ path: "../fonts/Manrope-normal.woff2", weight: "300 700", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Mehr Ethnics — A Legacy of Indian Elegance",
    template: "%s | Mehr Ethnics",
  },
  description:
    "Handloom Kota Doria, Chanderi and silk sarees, and hand-block printed bedsheets, cushions and curtains. From Jaipur, delivered across India.",
  keywords: [
    "saree shop in Jaipur",
    "Kota Doria sarees Jaipur",
    "Chanderi sarees Jaipur",
    "ethnic bedsheets Jaipur",
    "home furnishing Jaipur",
    "traditional Indian textiles Jaipur",
  ],
  openGraph: {
    title: "Mehr Ethnics — A Legacy of Indian Elegance",
    description:
      "Timeless Indian textiles and thoughtfully curated home furnishings, where tradition meets contemporary living.",
    type: "website",
    locale: "en_IN",
    siteName: "Mehr Ethnics",
    images: ["/images/editorial/hero-veranda.webp"],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [db, user] = await Promise.all([readDB(), getSessionUser()]);
  const trees = categoryTree(db);

  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`}>
      <body>
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_ID}');`}
            </Script>
          </>
        )}
        <ShopProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory"
          >
            Skip to content
          </a>
          <CustomCursor />
          <SiteHeader
            trees={trees}
            announcement={db.content.announcement}
            whatsapp={db.content.whatsapp}
            loggedIn={Boolean(user)}
          />
          <main id="main">{children}</main>
          <SiteFooter trees={trees} content={db.content} />
          <BagDrawer />
          <SearchOverlay />
          <Toast />
        </ShopProvider>
      </body>
    </html>
  );
}
