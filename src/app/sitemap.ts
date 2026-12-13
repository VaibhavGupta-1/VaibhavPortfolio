import type { MetadataRoute } from "next";
import { MISSION_LOGS } from "@/components/projects/missionLogs";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...MISSION_LOGS.map((m) => ({
      url: new URL(`missions/${m.slug}/`, SITE_URL).href,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
