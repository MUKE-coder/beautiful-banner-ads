import type { Metadata } from "next";
import Link from "next/link";
import { BannerStyles } from "beautiful-banner-ads";
import "./globals.css";

export const metadata: Metadata = {
  title: "beautiful-banner-ads — Next.js harness",
  description:
    "Layout-shift lab, ad-network layouts, frequency capping and unstyled mode for beautiful-banner-ads.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/*
          The whole point of the CLS fix: the package stylesheet is part of
          the server HTML, so the browser's first paint is already styled.
          `import "beautiful-banner-ads/styles.css"` does the same job if you
          would rather your bundler emit a cacheable CSS file.
        */}
        <BannerStyles />
      </head>
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            bba<span style={{ opacity: 0.4 }}>/harness</span>
          </Link>
          <Link href="/">Ad layouts</Link>
          <Link href="/network">Ad network</Link>
          <Link href="/cls">Layout-shift lab</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/capping">Frequency caps</Link>
          <Link href="/unstyled">Unstyled + Tailwind</Link>
        </header>
        {children}
      </body>
    </html>
  );
}
