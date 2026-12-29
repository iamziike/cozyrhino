import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Jersey_10 } from "next/font/google";
import type { ReactNode } from "react";
import { site } from "@/constants/site";
import "./globals.css";

const bodyFont = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson"
});

const pixelFont = Jersey_10({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-jersey"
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
    <html lang="en" className={`${bodyFont.variable} ${pixelFont.variable}`}>
      <body className="bg-earth font-body">{children}</body>
    </html>
  );
}
