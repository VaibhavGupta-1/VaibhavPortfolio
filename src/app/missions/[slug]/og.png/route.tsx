import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { FEATURED } from "@/components/projects/featured";
import { MISSION_LOGS, missionBySlug } from "@/components/projects/missionLogs";

// Link-preview image for each mission log, prerendered at build time to
// out/missions/<slug>/og.png and referenced from the page's metadata, so a
// shared mission link shows that project's own screens instead of no image.
// A route handler for the same reasons as app/og.png/route.tsx.
//
// The screenshots are JPEG copies in src/assets/og/: the image renderer
// behind next/og reads PNG, JPEG and GIF, not WebP.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return MISSION_LOGS.map((m) => ({ slug: m.slug }));
}

const W = 1200;
const H = 630;

// Phone shots are 330 x 733 (9:20), the browser shot 960 x 427. Tags are
// a short pick of what each repo's code actually uses.
const CARDS: Record<string, { kind: "phone" | "web"; files: string[]; tags: string[] }> = {
  maatritva: {
    kind: "phone",
    files: ["maatritva-1.jpg", "maatritva-2.jpg"],
    tags: ["Kotlin", "Jetpack Compose", "Room", "Google Maps"],
  },
  relayx: {
    kind: "phone",
    files: ["relayx-1.jpg", "relayx-2.jpg"],
    tags: ["Kotlin", "Jetpack Compose", "Coroutines & Flow", "Firestore"],
  },
  "merchantmate-ai": {
    kind: "phone",
    files: ["merchantmate-ai-1.jpg", "merchantmate-ai-2.jpg"],
    tags: ["Kotlin", "Jetpack Compose", "ML Kit OCR", "Groq API"],
  },
  "nutrimind-ai": {
    kind: "web",
    files: ["nutrimind-ai-1.jpg"],
    tags: ["TypeScript", "Next.js 16", "Tailwind CSS", "Firestore"],
  },
};

const STARS = Array.from({ length: 110 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 91.7 + n * 271.3) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * W, y: r(2) * H, s: r(3) < 0.9 ? 1.5 : 2.5, o: 0.2 + r(4) * 0.55 };
});

const dataUrl = async (file: string) =>
  `data:image/jpeg;base64,${(await readFile(path.join(process.cwd(), "src/assets/og", file))).toString("base64")}`;

const corner = (pos: Record<string, number>, borders: Record<string, string>) => (
  <div style={{ position: "absolute", width: 26, height: 26, display: "flex", ...pos, ...borders }} />
);

function Phone({ src, color, style }: { src: string; color: string; style: Record<string, string | number> }) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        padding: 7,
        borderRadius: 34,
        background: "#0b0f0d",
        border: "1px solid rgba(255,255,255,0.14)",
        boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 48px ${color}33`,
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og */}
      <img src={src} width={208} height={462} style={{ borderRadius: 27 }} alt="" />
    </div>
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const log = missionBySlug(slug)!;
  const project = FEATURED.find((f) => f.repo === log.repo)!;
  const color = project.color;
  const shots = CARDS[slug];
  const images = await Promise.all(shots.files.map(dataUrl));
  const line = `1.5px solid ${color}8c`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#020504",
          color: "#f4f4f5",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Nebula in the project's colour */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage: `radial-gradient(circle at 80% 45%, ${color}38, transparent 45%), radial-gradient(circle at 12% 8%, rgba(61,220,132,0.08), transparent 35%)`,
          }}
        />

        {STARS.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              width: s.s,
              height: s.s,
              borderRadius: 2,
              background: "#ffffff",
              opacity: s.o,
              display: "flex",
            }}
          />
        ))}

        {/* Screens */}
        {shots.kind === "phone" ? (
          <>
            <Phone src={images[1]} color={color} style={{ left: 905, top: 96, transform: "rotate(7deg)" }} />
            <Phone src={images[0]} color={color} style={{ left: 720, top: 74, transform: "rotate(-5deg)" }} />
          </>
        ) : (
          <div
            style={{
              position: "absolute",
              left: 610,
              top: 176,
              display: "flex",
              flexDirection: "column",
              borderRadius: 14,
              overflow: "hidden",
              background: "#0b0f0d",
              border: "1px solid rgba(255,255,255,0.14)",
              boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 48px ${color}33`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7, height: 30, padding: "0 14px", background: "#111614" }}>
              {[0, 1, 2].map((d) => (
                <div key={d} style={{ display: "flex", width: 9, height: 9, borderRadius: 9, background: "rgba(255,255,255,0.22)" }} />
              ))}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG by next/og */}
            <img src={images[0]} width={540} height={240} alt="" />
          </div>
        )}

        {/* Frame */}
        {corner({ left: 36, top: 36 }, { borderLeft: line, borderTop: line })}
        {corner({ right: 36, top: 36 }, { borderRight: line, borderTop: line })}
        {corner({ left: 36, bottom: 36 }, { borderLeft: line, borderBottom: line })}
        {corner({ right: 36, bottom: 36 }, { borderRight: line, borderBottom: line })}

        {/* Text */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "78px 84px",
            width: shots.kind === "phone" ? 690 : 600,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 16, letterSpacing: 3, color: "#8a9a93" }}>
            <div style={{ width: 10, height: 10, background: color, display: "flex", boxShadow: `0 0 14px ${color}` }} />
            <div style={{ display: "flex" }}>{`MISSION ${project.code} · ${log.kicker.toUpperCase()}`}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>{log.repo}</div>
            <div style={{ display: "flex", fontSize: 30, marginTop: 22, color: "#d4d4d8", lineHeight: 1.3 }}>{project.tagline}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
              {shots.tags.map((t) => (
                <div
                  key={t}
                  style={{
                    display: "flex",
                    padding: "7px 13px",
                    fontSize: 16,
                    letterSpacing: 1,
                    color: "#c8d2cd",
                    border: "1px solid rgba(255,255,255,0.14)",
                    background: "rgba(2,5,4,0.7)",
                  }}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", fontSize: 20, color: "#8a9a93", letterSpacing: 1 }}>
            Mission log · Vaibhav Gupta
          </div>
        </div>
      </div>
    ),
    { width: W, height: H },
  );
}
