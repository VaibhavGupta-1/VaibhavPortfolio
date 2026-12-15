// Static repo data, importable from server and client code alike.
// (github.ts is a client module; its hooks fetch the live data.)

/* ── Config ───────────────────────────────────────────────── */
export const GITHUB_USERNAME = "VaibhavGupta-1";

/* ── Types ────────────────────────────────────────────────── */
export interface GitHubRepo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  topics: string[];
  pushed_at: string;
  created_at: string;
  updated_at: string;
}

export interface EnrichedProject {
  id: string;
  name: string;
  tagline: string;
  description: string;
  tech: string[];
  color: string;
  icon: string;
  github: string;
  stars: number;
  forks: number;
  language: string | null;
  category: "android" | "ai" | "web" | "other";
  isFromGitHub: boolean;
}

/* ── Language → color mapping ─────────────────────────────── */
export const LANGUAGE_COLORS: Record<string, string> = {
  Kotlin: "#A97BFF",
  Java: "#b07219",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Dart: "#00B4AB",
  Swift: "#F05138",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#dea584",
};

/* ── Project color palette (cycled for auto-discovered repos) */
export const COLOR_PALETTE = [
  "#3ddc84", "#a3e635", "#34d399", "#fbbf24",
  "#34d399", "#60a5fa", "#fb923c", "#e879f9",
];

/* ── Icon palette for auto-discovered repos ──────────────── */
export const ICON_PALETTE = ["\u{1F4E6}", "\u{1F680}", "\u26A1", "\u{1F527}", "\u{1F6E0}\uFE0F", "\u{1F4A1}", "\u{1F9EA}", "\u{1F4F1}"];

/* ── Metadata registry ────────────────────────────────────── */
/*
 * Repos listed here get rich metadata on the portfolio.
 * Repos NOT listed here still appear but with auto-generated info.
 * Key = exact GitHub repo name (case-sensitive).
 */

interface RepoMetadata {
  icon: string;
  tagline: string;
  description: string;
  tech: string[];
  color: string;
  category: "android" | "ai" | "web" | "other";
}

export const REPO_METADATA: Record<string, RepoMetadata> = {
  RelayX: {
    icon: "\u{1F4E1}",
    tagline: "Real-time cross-device file transfer over the public internet",
    description:
      "Production-grade real-time cross-device file transfer app that moves files between completely unlinked devices over the public internet. Built with a reactive architecture using Firebase Firestore for signaling and Supabase Storage for file persistence, with chunked upload/download progress tracking.",
    tech: ["Kotlin", "Jetpack Compose", "Firebase Firestore", "Supabase Storage"],
    color: "#3ddc84",
    category: "android",
  },
  Maatritva: {
    icon: "\u{1F930}",
    tagline: "Maternal health app \u2014 Top 5 among 740+ teams",
    description:
      "Led a 4-member team to a Top 5 finish at the Make4Lucknow National Hackathon. Architected role-based access control for patients, doctors, and admins with Firebase Authentication and Realtime Database. Applied MVVM with Repository pattern and Hilt dependency injection for a clean, testable architecture.",
    tech: ["Kotlin", "Firebase Auth", "Realtime DB", "MVVM", "Hilt DI"],
    color: "#f472b6",
    category: "android",
  },
  MerchantMateAI: {
    icon: "\u{1F3EA}",
    tagline: "AI shop assistant for Indian kirana stores",
    description:
      "Android app that scans supplier invoices with on-device ML Kit OCR and parses them with Groq's LLaMA 3.3 70B, prevents expiry losses with AI action plans, generates supplier reorders for WhatsApp, and scores business health. Charts drawn with Compose Canvas.",
    tech: ["Kotlin", "Jetpack Compose", "Groq · LLaMA 3.3", "ML Kit OCR"],
    color: "#fb923c",
    category: "ai",
  },
  "Nutrimind-AI": {
    icon: "\u{1F9E0}",
    tagline: "Meal-photo nutrition tracker with a daily health dashboard",
    description:
      "Next.js 16 and TypeScript app for logging meals from a photo: an upload flow with in-browser checks, a nutrition breakdown, and a dashboard that totals the day's calories and macros into a health score, with meal history in Cloud Firestore. The analysis route returns sample estimates for now; connecting it to Gemini vision is the next step.",
    tech: ["TypeScript", "Next.js", "Tailwind CSS", "Firestore"],
    color: "#34d399",
    category: "web",
  },
  WeatherApp: {
    icon: "\u{1F324}\uFE0F",
    tagline: "Real-time weather app with Jetpack Compose & Retrofit",
    description:
      "A sleek Android weather app built with Jetpack Compose & Retrofit. Features real-time forecasts, clean UI, and location-based weather using the OpenWeather API.",
    tech: ["Kotlin", "Jetpack Compose", "Retrofit", "MVVM"],
    color: "#60a5fa",
    category: "android",
  },
  "TodoApp-Android-app": {
    icon: "📝",
    tagline: "Offline-first task manager with Clean Architecture & Hilt",
    description:
      "An offline-first task manager app built using Jetpack Compose, Room DB, Flow, Clean Architecture, and Dagger-Hilt for state-of-the-art Android development practices.",
    tech: ["Kotlin", "Jetpack Compose", "Room DB", "Hilt DI"],
    color: "#fbbf24",
    category: "android",
  },
  MyCamera: {
    icon: "📷",
    tagline: "High-performance camera app using Jetpack CameraX",
    description:
      "A high-performance custom camera application utilizing Jetpack CameraX to provide custom capture modes, image analysis, and real-time filter previews.",
    tech: ["Kotlin", "CameraX", "Jetpack Compose"],
    color: "#22d3ee",
    category: "android",
  },
};
