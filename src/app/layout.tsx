import type { Metadata } from "next";
import { Pixelify_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { site } from "@/constants/site";
import { getPeriod } from "@/lib/day-period";
import "./globals.css";

// Runs before the first paint, so the sky never flashes from one time of day to another.
const setPeriodScript = `document.documentElement.dataset.period = (${getPeriod})(new Date().getHours())`;

const pixelFont = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixelify"
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={pixelFont.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setPeriodScript }} />
      </head>
      <body className="bg-earth font-body">{children}</body>
    </html>
  );
}
