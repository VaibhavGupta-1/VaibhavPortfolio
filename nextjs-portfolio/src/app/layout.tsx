import type { Metadata } from "next";
import "./globals.css";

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
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="noise-overlay min-h-full flex flex-col relative z-[1]">
        <noscript>
          <style>{`
            /* Hide WebGL intro when JS is disabled */
            .relative.w-full.h-screen { display: none !important; }
          `}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
