import { ImageResponse } from "next/og";

// Link-preview image (LinkedIn, X, WhatsApp, Slack…), prerendered at build
// time to out/og.png. A route handler is used instead of the
// opengraph-image file convention because that one exports a file with no
// .png extension (served with the wrong content type on GitHub Pages) and
// its URL skips the GitHub Pages base path. Referenced in app/layout.tsx.
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };

const ACCENT = "#3ddc84";
const ACCENT_ALT = "#a3e635";

const TAGS = ["Kotlin", "Jetpack Compose", "Gemini / Groq APIs", "MVVM · Clean Architecture"];

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(61,220,132,0.28), transparent 45%), radial-gradient(circle at 10% 95%, rgba(163,230,53,0.18), transparent 40%)",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        {/* Availability pill */}
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 22px",
              borderRadius: 999,
              border: "1px solid rgba(61,220,132,0.35)",
              background: "rgba(61,220,132,0.08)",
              fontSize: 24,
              color: ACCENT,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 999, background: ACCENT }} />
            Open to Android & AI roles
          </div>
        </div>

        {/* Name + role */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>
            Vaibhav Gupta
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              fontSize: 44,
              fontWeight: 600,
              backgroundImage: `linear-gradient(90deg, ${ACCENT}, ${ACCENT_ALT})`,
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            Android Developer & AI Developer
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 28, color: "#a1a1aa" }}>
            3 internships · Hacktoberfest Supercontributor · Top 5 of 740+ teams
          </div>
        </div>

        {/* Tech tags */}
        <div style={{ display: "flex", gap: 14 }}>
          {TAGS.map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.04)",
                fontSize: 24,
                color: "#d4d4d8",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
