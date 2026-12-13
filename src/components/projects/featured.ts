import { REPO_METADATA, GITHUB_USERNAME } from "@/lib/repoData";

/*
 * The flagship projects shown as planets. Text comes from REPO_METADATA
 * (single source of truth); this file only adds how each world looks.
 *
 * kind: 0 banded gas giant · 1 rocky · 2 ocean world with clouds · 3 marbled
 */

export interface PlanetLook {
  kind: 0 | 1 | 2 | 3;
  colors: [string, string, string]; // base, secondary, highlight
  radius: number;  // scene units
  orbit: number;   // orbit radius
  phase: number;   // starting angle (rad)
  tilt: number;    // axial tilt (rad)
  ring?: boolean;
  moons?: number;
  award?: boolean; // gold satellite
}

export interface FeaturedProject {
  repo: string;
  code: string;      // mission number
  worldType: string; // shown in the dossier
  badge?: string;
  look: PlanetLook;
  github: string;
  // from REPO_METADATA
  tagline: string;
  description: string;
  tech: string[];
  color: string;
  category: "android" | "ai" | "web" | "other";
}

const LOOKS: { repo: string; code: string; worldType: string; badge?: string; color?: string; look: PlanetLook }[] = [
  {
    repo: "Maatritva",
    code: "01",
    worldType: "Living world · marbled",
    badge: "Top 5 · 740+ teams",
    look: { kind: 3, colors: ["#f472b6", "#7a1f4f", "#ffd1e8"], radius: 0.46, orbit: 5.3, phase: 0.6, tilt: 0.25, moons: 1, award: true },
  },
  {
    repo: "RelayX",
    code: "02",
    worldType: "Ringed gas giant",
    look: { kind: 0, colors: ["#3ddc84", "#0b4a2c", "#c8ffe2"], radius: 0.58, orbit: 6.8, phase: 2.6, tilt: 0.4, ring: true, moons: 2 },
  },
  {
    repo: "MerchantMateAI",
    code: "03",
    worldType: "Rocky trade world",
    look: { kind: 1, colors: ["#fb923c", "#5a2a0c", "#ffd6a8"], radius: 0.36, orbit: 2.5, phase: 4.2, tilt: 0.15 },
  },
  {
    repo: "Nutrimind-AI",
    code: "04",
    worldType: "Ocean world",
    color: "#38bdf8",
    look: { kind: 2, colors: ["#38bdf8", "#0b3b5c", "#86efac"], radius: 0.42, orbit: 3.8, phase: 1.4, tilt: 0.3, moons: 1 },
  },
];

export const FEATURED: FeaturedProject[] = LOOKS.map(({ repo, code, worldType, badge, color, look }) => {
  const meta = REPO_METADATA[repo];
  return {
    repo, code, worldType, badge, look,
    github: `https://github.com/${GITHUB_USERNAME}/${repo}`,
    tagline: meta.tagline,
    description: meta.description,
    tech: meta.tech,
    color: color ?? meta.color,
    category: meta.category,
  };
});
