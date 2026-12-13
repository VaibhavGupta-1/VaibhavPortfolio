"use client";

import { useState, useEffect } from "react";
import { GITHUB_USERNAME, LANGUAGE_COLORS, REPO_METADATA, COLOR_PALETTE, ICON_PALETTE, type GitHubRepo, type EnrichedProject } from "./repoData";

export { GITHUB_USERNAME, LANGUAGE_COLORS, REPO_METADATA };
export type { GitHubRepo, EnrichedProject };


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

/** Totals across the portfolio repos (shared, cached request). */
export async function loadGitHubStats(): Promise<GitHubStats> {
  const repos = (await fetchGitHubRepos()).filter(isPortfolioRepo);
  return {
    totalRepos: repos.length,
    totalStars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    totalForks: repos.reduce((sum, r) => sum + r.forks_count, 0),
    languages: [...new Set(repos.map((r) => r.language).filter(Boolean))] as string[],
  };
}

export function useGitHubStats() {
  const [stats, setStats] = useState<GitHubStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const s = await loadGitHubStats();
        if (!cancelled) setStats(s);
      } catch {
        // keep null on error
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return stats;
}
