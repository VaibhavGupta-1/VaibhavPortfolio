"use client";

import { useState, useEffect } from "react";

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
const COLOR_PALETTE = [
  "#3ddc84", "#a3e635", "#34d399", "#fbbf24",
  "#34d399", "#60a5fa", "#fb923c", "#e879f9",
];

/* ── Icon palette for auto-discovered repos ──────────────── */
const ICON_PALETTE = ["\u{1F4E6}", "\u{1F680}", "\u26A1", "\u{1F527}", "\u{1F6E0}\uFE0F", "\u{1F4A1}", "\u{1F9EA}", "\u{1F4F1}"];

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
    tagline: "AI-powered merchant assistant for business intelligence",
    description:
      "AI-powered merchant assistant application built with Kotlin and Jetpack Compose, helping small business owners with intelligent inventory management, sales analytics, and customer insights.",
    tech: ["Kotlin", "Jetpack Compose", "AI/ML"],
    color: "#fb923c",
    category: "ai",
  },
  "Nutrimind-AI": {
    icon: "\u{1F9E0}",
    tagline: "AI-powered food and health intelligence platform",
    description:
      "AI-powered food and health intelligence platform using Gemini and Google Cloud. Analyzes food images and provides nutritional insights with personalized health recommendations.",
    tech: ["TypeScript", "Gemini API", "Google Cloud"],
    color: "#34d399",
    category: "ai",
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

/* ── Repos to EXCLUDE from the portfolio ─────────────────── */
const EXCLUDED_REPOS = new Set([
  "VaibhavGupta-1",   // GitHub profile README repo
  "VaibhavPortfolio", // This portfolio itself
  "FSD",              // College assignment / non-project
  "amd-ideathon",     // Hackathon placeholder
]);

/* ── Keep only the user's own, non-excluded repos ────────── */
// `type=owner` still returns forks (e.g. repos forked to open PRs), which
// would otherwise be counted and listed as the user's own projects. Repos
// curated in REPO_METADATA always count, even if they are forks (a team
// hackathon repo forked into this account, for example).
function isPortfolioRepo(repo: GitHubRepo): boolean {
  if (EXCLUDED_REPOS.has(repo.name)) return false;
  return !repo.fork || repo.name in REPO_METADATA;
}

/* ── Infer category from language / topics ───────────────── */
function inferCategory(repo: GitHubRepo): "android" | "ai" | "web" | "other" {
  const lang = (repo.language || "").toLowerCase();
  const topics = repo.topics.map((t) => t.toLowerCase());

  if (topics.some((t) => ["ai", "ml", "machine-learning", "gemini", "groq", "openai", "generative-ai"].includes(t))) return "ai";
  if (topics.some((t) => ["android", "kotlin", "jetpack-compose"].includes(t))) return "android";
  if (lang === "kotlin" || lang === "java") return "android";
  if (["typescript", "javascript", "html", "css"].includes(lang)) return "web";
  if (["python"].includes(lang)) return "ai";
  return "other";
}

/* ── Enrich a GitHub repo with metadata ──────────────────── */
function enrichRepo(repo: GitHubRepo, index: number): EnrichedProject {
  const meta = REPO_METADATA[repo.name];

  if (meta) {
    return {
      id: repo.name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      name: repo.name,
      tagline: meta.tagline,
      description: meta.description,
      tech: meta.tech,
      color: meta.color,
      icon: meta.icon,
      github: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      category: meta.category,
      isFromGitHub: true,
    };
  }

  // Auto-generate metadata for new repos
  return {
    id: repo.name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
    name: repo.name,
    tagline: repo.description || `${repo.language || "Code"} project`,
    description: repo.description || `A ${repo.language || "software"} project hosted on GitHub.`,
    tech: [repo.language || "Code", ...repo.topics.slice(0, 3)].filter(Boolean) as string[],
    color: COLOR_PALETTE[index % COLOR_PALETTE.length],
    icon: ICON_PALETTE[index % ICON_PALETTE.length],
    github: repo.html_url,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    language: repo.language,
    category: inferCategory(repo),
    isFromGitHub: true,
  };
}

/* ── In-memory cache ──────────────────────────────────────── */
let cachedRepos: GitHubRepo[] | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
let inFlight: Promise<GitHubRepo[]> | null = null;

async function fetchGitHubRepos(): Promise<GitHubRepo[]> {
  const now = Date.now();
  if (cachedRepos && now - cacheTimestamp < CACHE_TTL) {
    return cachedRepos;
  }
  // Share one request between all callers (useGitHubRepos, useGitHubStats,
  // StrictMode double-mounts) instead of firing several at once.
  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const res = await fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=50&type=owner`,
        {
          headers: {
            Accept: "application/vnd.github.v3+json",
          },
        }
      );

      if (!res.ok) throw new Error(`GitHub API ${res.status}`);

      const repos: GitHubRepo[] = await res.json();
      cachedRepos = repos;
      cacheTimestamp = Date.now();
      return repos;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

/* ── Hook: useGitHubRepos ─────────────────────────────────── */
export function useGitHubRepos() {
  const [repos, setRepos] = useState<EnrichedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // No "already fetched" guard here: in dev, StrictMode mounts → cleans up →
    // re-mounts, and a guard would skip the second run while the first is
    // cancelled, leaving `loading` stuck. Duplicate requests are avoided by the
    // shared in-flight promise in fetchGitHubRepos instead.
    let cancelled = false;

    async function load() {
      try {
        const raw = await fetchGitHubRepos();

        if (cancelled) return;

        const filtered = raw.filter(isPortfolioRepo);
        const enriched = filtered.map((r, i) => enrichRepo(r, i));

        // Sort: repos with metadata first, then by recently pushed
        enriched.sort((a, b) => {
          const aMeta = REPO_METADATA[a.name] ? 0 : 1;
          const bMeta = REPO_METADATA[b.name] ? 0 : 1;
          if (aMeta !== bMeta) return aMeta - bMeta;
          return 0; // preserve push-order from API
        });

        setRepos(enriched);
        setError(null);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to fetch repos");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { repos, loading, error };
}

/* ── Hook: useGitHubStats ─────────────────────────────────── */
export interface GitHubStats {
  totalRepos: number;
  totalStars: number;
  totalForks: number;
  languages: string[];
}

export function useGitHubStats() {
  const [stats, setStats] = useState<GitHubStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const repos = await fetchGitHubRepos();
        if (cancelled) return;

        const filtered = repos.filter(isPortfolioRepo);

        const totalStars = filtered.reduce((sum, r) => sum + r.stargazers_count, 0);
        const totalForks = filtered.reduce((sum, r) => sum + r.forks_count, 0);
        const langs = new Set(filtered.map((r) => r.language).filter(Boolean));

        setStats({
          totalRepos: filtered.length,
          totalStars,
          totalForks,
          languages: [...langs] as string[],
        });
      } catch {
        // keep null on error
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return stats;
}
