import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { BRAND } from "@/lib/brand";
import { getLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import ProductAnalytics from "./components/analytics";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: BRAND.name,
  description: "Personality test",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body className="antialiased">
        {children}
        <Analytics />
        <ProductAnalytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
