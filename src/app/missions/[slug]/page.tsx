import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SpaceBackground from "@/components/space/SpaceBackground";
import { Corners } from "@/components/ui/SectorPanel";
import { FEATURED } from "@/components/projects/featured";
import { MISSION_LOGS, missionBySlug } from "@/components/projects/missionLogs";
import ScreenGallery from "@/components/projects/ScreenGallery";
import { screensFor } from "@/components/projects/screens";
import { SITE_URL } from "@/lib/site";

/*
 * A case study per flagship project ("mission log"), prerendered for each
 * entry in MISSION_LOGS. Content lives in components/projects/missionLogs.ts.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return MISSION_LOGS.map((m) => ({ slug: m.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const log = missionBySlug(slug);
  if (!log) return {};
  const project = FEATURED.find((f) => f.repo === log.repo)!;
  const url = new URL(`missions/${slug}/`, SITE_URL).href;
  const title = `${log.repo} · Mission log · Vaibhav Gupta`;
  // Built by ./og.png/route.tsx. Absolute, like the site-wide image in
  // app/layout.tsx; the page's openGraph replaces the layout's, image included.
  const image = {
    url: new URL(`missions/${slug}/og.png`, SITE_URL).href,
    width: 1200,
    height: 630,
    alt: `${log.repo}: ${project.tagline}. Mission log by Vaibhav Gupta`,
  };
  return {
    title,
    description: `${project.tagline}. ${log.brief}`.slice(0, 300),
    alternates: { canonical: url },
    openGraph: { title, description: project.tagline, url, type: "article", images: [image] },
    twitter: { card: "summary_large_image", title, description: project.tagline, images: [image] },
  };
}

function Planet({ colors, ring }: { colors: [string, string, string]; ring?: boolean }) {
  const [a, b, c] = colors;
  return (
    <div aria-hidden="true" className="relative w-44 h-44 sm:w-56 sm:h-56 shrink-0">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 30%, ${c} 0%, ${a} 26%, ${b} 70%, #010302 100%)`,
          boxShadow: `0 0 60px -10px ${a}, inset -18px -22px 40px rgba(0,0,0,0.75)`,
        }}
      />
      {ring && (
        <div
          className="absolute left-1/2 top-1/2 w-[170%] h-[34%] rounded-[50%] border"
          style={{ transform: "translate(-50%, -50%) rotate(-16deg)", borderColor: `${a}66`, boxShadow: `0 0 18px -6px ${a}` }}
        />
      )}
    </div>
  );
}

function Module({
  label,
  color,
  children,
  className = "",
  id,
}: {
  label: string;
  color: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`ship-module !min-h-0 ${className}`} style={{ "--c": color } as React.CSSProperties}>
      <span className="mod-corner left-2 top-2 border-l border-t" />
      <span className="mod-corner right-2 top-2 border-r border-t" />
      <span className="mod-corner left-2 bottom-2 border-l border-b" />
      <span className="mod-corner right-2 bottom-2 border-r border-b" />
      <h2 className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-500 mb-4">{label}</h2>
      {children}
    </section>
  );
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="flex flex-col gap-2.5">
    {items.map((t) => (
      <li key={t} className="flex gap-3 text-[14px] text-zinc-300 leading-relaxed">
        <span aria-hidden="true" className="mt-[9px] w-1.5 h-1.5 shrink-0 bg-[var(--c)]" />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

export default async function MissionPage({ params }: Props) {
  const { slug } = await params;
  const log = missionBySlug(slug);
  if (!log) notFound();
  const project = FEATURED.find((f) => f.repo === log.repo)!;
  const i = MISSION_LOGS.indexOf(log);
  const prev = MISSION_LOGS[(i - 1 + MISSION_LOGS.length) % MISSION_LOGS.length];
  const next = MISSION_LOGS[(i + 1) % MISSION_LOGS.length];
  const color = project.color;
  const screens = screensFor(log.repo);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: log.repo,
    description: project.tagline,
    codeRepository: project.github,
    programmingLanguage: log.stack.slice(0, 3),
    author: { "@type": "Person", name: "Vaibhav Gupta", url: SITE_URL },
  };

  return (
    <>
      <SpaceBackground />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <main className="relative z-[1] max-w-[1100px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24" style={{ "--c": color } as React.CSSProperties}>
        <nav className="flex items-center justify-between mb-10 font-mono text-[11px] tracking-[0.2em] uppercase">
          <Link href="/#projects" className="text-zinc-400 hover:text-[var(--accent)] transition-colors">
            <span aria-hidden="true">←</span> Back to systems
          </Link>
          <span className="text-zinc-600">Mission {project.code} · Log</span>
        </nav>

        {/* Header */}
        <header className="sector-panel overflow-hidden flex flex-col-reverse md:flex-row md:items-center justify-between gap-8 mb-3">
          <Corners size="lg" />
          <div className="max-w-xl">
            <p className="hud-label mb-3" style={{ color }}>
              Mission {project.code} · {log.kicker}
            </p>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white" style={{ fontFamily: "var(--font-outfit)" }}>
              {log.repo}
            </h1>
            <p className="text-lg text-zinc-200 mt-3 leading-snug">{project.tagline}</p>
            {log.role && <p className="font-mono text-[11px] tracking-[0.15em] uppercase text-zinc-500 mt-4">Role · {log.role}</p>}
            <div className="flex flex-wrap gap-3 mt-7">
              <a
                href={project.github}
                data-umami-event="project-source"
                data-umami-event-project={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-transform hover:-translate-y-0.5"
                style={{ background: color, boxShadow: `0 6px 24px -8px ${color}` }}
              >
                View source <span className="sr-only">(opens in a new tab)</span>
              </a>
              {log.extraLinks?.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-200 hover:text-white hover:border-white/25 transition-colors"
                >
                  {l.label} <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
          <Planet colors={project.look.colors} ring={project.look.ring} />
        </header>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Module label="Brief" color={color} className="md:col-span-2">
            <p className="text-[15px] md:text-base text-zinc-200 leading-relaxed">{log.brief}</p>
          </Module>

          {screens && (
            <Module label="Screens" color={color} className="md:col-span-2" id="screens">
              <ScreenGallery screens={screens} project={log.repo} />
            </Module>
          )}

          <Module label="Approach" color={color} className="md:col-span-2">
            <Bullets items={log.approach} />
          </Module>

          <Module label="The hard call" color={color} className="md:col-span-2">
            <h3 className="text-xl md:text-2xl font-semibold text-white tracking-tight mb-3" style={{ fontFamily: "var(--font-outfit)" }}>
              {log.hardCall.title}
            </h3>
            <p className="text-[14px] text-zinc-300 leading-relaxed max-w-3xl">{log.hardCall.body}</p>
          </Module>

          <Module label="Architecture" color={color} className={log.next ? "" : "md:col-span-2"}>
            <ol className="flex flex-col gap-1.5">
              {log.architecture.map((a, k) => (
                <li key={a.layer} className="sector-tile px-3.5 py-2.5 grid grid-cols-[6.5rem_1fr] gap-3 items-baseline">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color, opacity: 1 - k * 0.15 }}>
                    {a.layer}
                  </span>
                  <span className="text-[13px] text-zinc-300">{a.parts}</span>
                </li>
              ))}
            </ol>
          </Module>

          {log.next && (
            <Module label="Next on the roadmap" color={color}>
              <Bullets items={log.next} />
            </Module>
          )}

          <Module label="Outcome" color={color}>
            <Bullets items={log.outcome} />
          </Module>

          <Module label="Stack" color={color}>
            <ul className="flex flex-wrap gap-1.5">
              {log.stack.map((t) => (
                <li key={t} className="engraved-tag">{t}</li>
              ))}
            </ul>
          </Module>
        </div>

        {/* Prev / next */}
        <nav aria-label="Other missions" className="grid grid-cols-2 gap-3 mt-10">
          {[
            { m: prev, dir: "Previous" },
            { m: next, dir: "Next" },
          ].map(({ m, dir }) => (
            <Link key={dir} href={`/missions/${m.slug}/`} className={`sector-tile px-4 py-4 ${dir === "Next" ? "text-right" : ""}`}>
              <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-600">{dir} mission</span>
              <span className="block text-base font-semibold text-zinc-100 mt-1">
                {dir === "Previous" && <span aria-hidden="true">← </span>}
                {m.repo}
                {dir === "Next" && <span aria-hidden="true"> →</span>}
              </span>
            </Link>
          ))}
        </nav>
      </main>
    </>
  );
}
