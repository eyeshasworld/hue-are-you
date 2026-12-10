import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PaperTexture } from "@/components/layout/PaperTexture";
import "./globals.css";

// Founder-supplied display face. Lives in public/fonts so it can be swapped
// for a new version by replacing the file.
const display = localFont({
  src: "../../public/fonts/AyeshaBold-Regular.otf",
  variable: "--font-display-face",
  display: "swap",
});

// Temporary body face until the founder supplies one.
const body = Geist({
  variable: "--font-body-face",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "hue are you?", template: "%s · hue are you?" },
  description: "More than a favorite color.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <PaperTexture />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
