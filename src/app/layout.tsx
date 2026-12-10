import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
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
    // suppressHydrationWarning: browser extensions (e.g. Grammarly) add attributes to
    // <html>/<body> before React loads. This only silences attribute diffs on these two tags.
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="desk flex min-h-full flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
