import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// Built by app/og.png/route.tsx. Absolute, because base-path handling for
// relative metadata URLs is not applied on GitHub Pages project sites.
const OG_IMAGE = {
  url: new URL("og.png", SITE_URL).href,
  width: 1200,
  height: 630,
  alt: "Vaibhav Gupta — Android Developer & AI Developer",
};

// Self-hosted at build time by next/font: no requests to Google from visitors.
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

// viewport-fit=cover lets the bottom island use env(safe-area-inset-bottom)
// to sit above the iPhone home indicator.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#030806",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: SITE_URL },
  title: "Vaibhav Gupta — Android Developer & AI Developer",
  description:
    "Portfolio of Vaibhav Gupta: Android Developer & AI Developer specializing in Kotlin, Jetpack Compose, Generative AI (Gemini/Groq APIs), MVVM, and Clean Architecture.",
  keywords: [
    "Vaibhav Gupta",
    "Android Developer",
    "AI Developer",
    "Portfolio",
    "Kotlin",
    "Jetpack Compose",
    "Generative AI",
    "Gemini API",
    "Groq API",
    "Open Source",
  ],
  authors: [{ name: "Vaibhav Gupta" }],
  openGraph: {
    title: "Vaibhav Gupta — Android Developer & AI Developer",
    description:
      "Android Developer & AI Developer · Open Source Contributor · Hackathon Winner",
    type: "website",
    url: SITE_URL,
    siteName: "Vaibhav Gupta",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vaibhav Gupta — Android Developer & AI Developer",
    description:
      "Android Developer & AI Developer · Open Source Contributor · Hackathon Winner",
    images: [OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="noise-overlay min-h-full flex flex-col relative z-[1]">
        {children}
      </body>
    </html>
  );
}
