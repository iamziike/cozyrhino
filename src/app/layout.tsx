import type { Metadata } from "next";
import { Caprasimo, Figtree } from "next/font/google";
import type { ReactNode } from "react";
import { site } from "@/constants/site";
import "./globals.css";

const bodyFont = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree"
});

const displayFont = Caprasimo({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-caprasimo"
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
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="bg-earth font-body">{children}</body>
    </html>
  );
}
