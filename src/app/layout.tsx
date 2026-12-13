import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { GITHUB_URL, LINKEDIN_URL } from "@/lib/links";
import Analytics from "@/components/analytics/Analytics";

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
    "Vaibhav Gupta is an Android and AI developer who builds Kotlin and Jetpack Compose apps with Gemini and Groq inside. Three internships, Hacktoberfest 2025 Supercontributor, top 5 of 740+ hackathon teams.",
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

// Structured data for search engines: who this site is about.
const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Vaibhav Gupta",
  url: SITE_URL,
  image: OG_IMAGE.url,
  jobTitle: "Android & AI Developer",
  worksFor: { "@type": "Organization", name: "JKW Innovatics" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "ABES Engineering College" },
  knowsAbout: ["Android", "Kotlin", "Jetpack Compose", "Generative AI", "Gemini API", "Groq API", "Clean Architecture"],
  sameAs: [GITHUB_URL, LINKEDIN_URL],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD).replace(/</g, "\\u003c") }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
