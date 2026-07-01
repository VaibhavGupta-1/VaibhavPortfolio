import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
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
      className={`${inter.variable} ${outfit.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="noise-overlay min-h-full flex flex-col relative z-[1]">
        {children}
      </body>
    </html>
  );
}
