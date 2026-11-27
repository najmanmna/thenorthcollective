import type { Metadata } from "next";
import { Lato } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { CategoryStrip } from "@/components/layout/category-strip";
import { Footer } from "@/components/layout/footer";
import { OrderListProvider } from "@/features/orders/order-list-context";
import { getAllCategories, getAllSubcategories } from "@/lib/sanity/queries";

const lato = Lato({
  weight: ["400", "700"],
  variable: "--font-sans",
  subsets: ["latin"],
});

const SITE_URL = "https://northcollectivestore.com";
const SITE_TITLE = "The North Collective, Curated Global Finds";
const SITE_DESCRIPTION = "Curated global finds, sourced from Canada.";
const GOOGLE_ADS_ID = "AW-944928491";
const GTM_CONTAINER_ID = "GTM-PPG7LK35";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "The North Collective",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [categories, subcategories] = await Promise.all([
    getAllCategories(),
    getAllSubcategories(),
  ]);

  return (
    <html lang="en" className={`${lato.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Script
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`}
          strategy="afterInteractive"
        />
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-ads-gtag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GOOGLE_ADS_ID}');
          `}
        </Script>
        <OrderListProvider>
          <Navbar categories={categories} subcategories={subcategories} />
          <CategoryStrip categories={categories} subcategories={subcategories} />
          {children}
          <Footer />
        </OrderListProvider>
      </body>
    </html>
  );
}
