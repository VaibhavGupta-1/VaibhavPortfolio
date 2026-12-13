import type { ReactNode } from "react";

/*
 * The frame every section sits in: a dark glass panel with etched corner
 * brackets, a HUD sector label, the title and an optional line on the
 * right. Matches the ship modules in Technical Capabilities.
 */

export function Corners({ size = "sm" }: { size?: "sm" | "lg" }) {
  const c = size === "lg" ? "sector-corner sector-corner-lg" : "sector-corner";
  return (
    <>
      <span aria-hidden="true" className={`${c} left-3 top-3 border-l border-t`} />
      <span aria-hidden="true" className={`${c} right-3 top-3 border-r border-t`} />
      <span aria-hidden="true" className={`${c} left-3 bottom-3 border-l border-b`} />
      <span aria-hidden="true" className={`${c} right-3 bottom-3 border-r border-b`} />
    </>
  );
}

export default function SectorPanel({
  sector,
  kicker,
  title,
  aside,
  children,
  className = "",
  headingId,
}: {
  sector: string; // "01"
  kicker: string; // "Crew dossier"
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  headingId?: string;
}) {
  return (
    <div className={`sector-panel ${className}`}>
      <Corners size="lg" />
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 md:mb-8">
        <div>
          <p className="hud-label mb-2">
            Sector {sector} · {kicker}
          </p>
          <h2 id={headingId} className="text-2xl md:text-3xl font-bold tracking-tight text-white" style={{ fontFamily: "var(--font-outfit)" }}>
            {title}
          </h2>
        </div>
        {aside && <div className="text-xs md:text-sm text-zinc-500 md:text-right md:max-w-sm">{aside}</div>}
      </header>
      {children}
    </div>
  );
}
