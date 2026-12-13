import { ImageResponse } from "next/og";

// Link-preview image (LinkedIn, X, WhatsApp, Slack…), prerendered at build
// time to out/og.png. A route handler is used instead of the
// opengraph-image file convention because that one exports a file with no
// .png extension (served with the wrong content type on GitHub Pages) and
// its URL skips the GitHub Pages base path. Referenced in app/layout.tsx.
export const dynamic = "force-static";

const W = 1200;
const H = 630;
const ACCENT = "#3ddc84";

const TAGS = ["Kotlin", "Jetpack Compose", "Gemini · Groq", "Clean Architecture"];

// Deterministic starfield (same image every build).
const STARS = Array.from({ length: 140 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * W, y: r(2) * H, s: r(3) < 0.9 ? 1.5 : 2.5, o: 0.25 + r(4) * 0.6 };
});

const corner = (pos: Record<string, number>, borders: Record<string, string>) => (
  <div style={{ position: "absolute", width: 26, height: 26, display: "flex", ...pos, ...borders }} />
);

export function GET() {
  const line = `1.5px solid rgba(61,220,132,0.55)`;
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
        {/* Nebula */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle at 78% 22%, rgba(61,220,132,0.16), transparent 42%), radial-gradient(circle at 18% 10%, rgba(56,189,248,0.08), transparent 35%)",
          }}
        />

        {/* Stars */}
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

        {/* Planet rim rising from the bottom right */}
        <div
          style={{
            position: "absolute",
            left: 520,
            top: 430,
            width: 1100,
            height: 1100,
            borderRadius: 9999,
            display: "flex",
            background: "radial-gradient(circle at 40% 18%, #0d3a25 0%, #051a10 32%, #020604 60%)",
            boxShadow: "0 -6px 60px rgba(61,220,132,0.45), inset 0 3px 0 rgba(160,255,205,0.55)",
          }}
        />

        {/* Orbit ring */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 70,
            width: 420,
            height: 420,
            borderRadius: 9999,
            border: "1px solid rgba(255,255,255,0.10)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 1082,
            top: 160,
            width: 14,
            height: 14,
            borderRadius: 9999,
            background: ACCENT,
            boxShadow: `0 0 24px ${ACCENT}`,
            display: "flex",
          }}
        />

        {/* Frame */}
        {corner({ left: 36, top: 36 }, { borderLeft: line, borderTop: line })}
        {corner({ right: 36, top: 36 }, { borderRight: line, borderTop: line })}
        {corner({ left: 36, bottom: 36 }, { borderLeft: line, borderBottom: line })}
        {corner({ right: 36, bottom: 36 }, { borderRight: line, borderBottom: line })}

        {/* Content */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "80px 84px",
            width: "100%",
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 18, letterSpacing: 5, color: "#8a9a93" }}>
            <div style={{ width: 10, height: 10, background: ACCENT, display: "flex", boxShadow: `0 0 14px ${ACCENT}` }} />
            <div style={{ display: "flex" }}>TRANSMISSION · VG-01</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>Vaibhav Gupta</div>
            <div style={{ display: "flex", fontSize: 38, marginTop: 20, color: "#d4d4d8" }}>
              Android & AI Developer
            </div>
            <div style={{ display: "flex", fontSize: 22, marginTop: 18, color: "#8a9a93" }}>
              3 internships · Hacktoberfest Supercontributor · Top 5 of 740+ teams
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            {TAGS.map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  padding: "9px 16px",
                  fontSize: 18,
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
      </div>
    ),
    { width: W, height: H },
  );
}
