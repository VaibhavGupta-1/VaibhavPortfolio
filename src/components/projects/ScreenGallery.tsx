"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { ProjectScreens } from "./screens";

/*
 * Screenshots of a project, in phone or browser frames. Clicking one opens
 * it large in a native modal <dialog>: the browser traps and restores
 * focus, Esc closes, and the arrow keys step through.
 */

export function DeviceFrame({
  kind,
  children,
  label,
  compact = false,
}: {
  kind: ProjectScreens["kind"];
  children: React.ReactNode;
  label?: string;
  /** Thumbnail size: thinner bezel, no address bar text. */
  compact?: boolean;
}) {
  if (kind === "phone") {
    return (
      <span
        className={`relative block bg-[#060908] ring-1 ring-white/10 ${
          compact ? "rounded-[6px] p-[2px]" : "rounded-[20px] p-[5px] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.95)]"
        }`}
      >
        <span className={`relative block overflow-hidden bg-black ${compact ? "rounded-[4px]" : "rounded-[15px]"}`}>{children}</span>
      </span>
    );
  }
  return (
    <span
      className={`block overflow-hidden ring-1 ring-white/10 bg-[#060908] ${
        compact ? "rounded-[3px]" : "rounded-[6px] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.95)]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex items-center border-b border-white/[0.06] ${compact ? "gap-[2px] h-2 px-1" : "gap-1.5 h-7 px-3"}`}
      >
        <i className={`rounded-full bg-white/15 ${compact ? "w-[3px] h-[3px]" : "w-2 h-2"}`} />
        <i className={`rounded-full bg-white/15 ${compact ? "w-[3px] h-[3px]" : "w-2 h-2"}`} />
        <i className={`rounded-full bg-white/15 ${compact ? "w-[3px] h-[3px]" : "w-2 h-2"}`} />
        {label && !compact && <span className="ml-3 font-mono text-[10px] tracking-wider text-zinc-500 truncate">{label}</span>}
      </span>
      {children}
    </span>
  );
}

/** A fanned stack of small thumbnails linking to a project's screens; it spreads on hover. */
export function ScreensPeek({
  screens,
  href,
  project,
  color,
}: {
  screens: ProjectScreens;
  href: string;
  project: string;
  color: string;
}) {
  const phone = screens.kind === "phone";
  const mid = (screens.preview.length - 1) / 2;
  return (
    <Link
      href={href}
      data-umami-event="screens-open"
      data-umami-event-project={project}
      className="group shrink-0 flex items-center gap-3 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c)]"
      style={{ "--c": color } as React.CSSProperties}
    >
      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-500 group-hover:text-white transition-colors whitespace-nowrap">
        {screens.shots.length} screens<span className="sr-only"> of {project}</span> <span aria-hidden="true">→</span>
      </span>
      <span aria-hidden="true" className="flex items-center py-1">
        {screens.preview.map((src, k) => (
          <span
            key={src.src}
            className={`relative ${phone ? "w-8" : "w-20"} ${k === 0 ? "" : phone ? "-ml-3" : "-ml-14"} rotate-[var(--r)] transition-[rotate,translate] duration-300 ease-out group-hover:rotate-[calc(var(--r)*1.6)] group-hover:translate-x-[var(--x)]`}
            style={
              {
                "--r": `${(k - mid) * (phone ? 9 : 5)}deg`,
                "--x": `${(k - mid) * (phone ? 5 : 10)}px`,
                zIndex: k === Math.round(mid) ? 2 : 1,
              } as React.CSSProperties
            }
          >
            <DeviceFrame kind={screens.kind} compact>
              <Image src={src} alt="" sizes={phone ? "32px" : "80px"} className="block w-full h-auto" />
            </DeviceFrame>
          </span>
        ))}
      </span>
    </Link>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function ScreenGallery({ screens, project }: { screens: ProjectScreens; project: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const { kind, shots } = screens;
  const phone = kind === "phone";
  const shot = shots[index];
  // An odd number of browser shots: the first one takes the full width.
  const wideFirst = !phone && shots.length % 2 === 1;

  const swipe = useRef<{ x: number; y: number } | null>(null);

  // Fetch the neighbours of the shot on screen, so stepping is instant even
  // before the strip's lazy images have loaded.
  const warm = (i: number) => {
    for (const n of [i - 1, i + 1]) new window.Image().src = shots[(n + shots.length) % shots.length].src.src;
  };
  const open = (i: number) => {
    setIndex(i);
    warm(i);
    dialogRef.current?.showModal();
  };
  const step = (d: number) => {
    const next = (index + d + shots.length) % shots.length;
    setIndex(next);
    warm(next);
  };

  return (
    <>
      {/* Phones: a swipeable strip on small screens; from md up, one centred row
          of columns up to 210px wide that shrink evenly when space runs out */}
      <ul
        role="list"
        className={
          phone
            ? "flex md:grid md:grid-cols-[repeat(var(--n),minmax(0,210px))] md:justify-center gap-4 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-2 px-2 pt-2 pb-3"
            : "grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 pt-2"
        }
        style={phone ? ({ "--n": shots.length } as React.CSSProperties) : undefined}
      >
        {shots.map((s, i) => (
          <li
            key={s.caption}
            className={phone ? "snap-start shrink-0 w-[58%] sm:w-[38%] md:w-auto" : wideFirst && i === 0 ? "md:col-span-2" : undefined}
          >
            <button
              type="button"
              onClick={() => open(i)}
              className={`group block w-full text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--c)] ${
                phone ? "rounded-[20px]" : "rounded-[6px]"
              }`}
            >
              <span className="block transition-transform duration-300 group-hover:-translate-y-1">
                <DeviceFrame kind={kind} label={s.path}>
                  <Image
                    src={s.src}
                    alt={s.alt}
                    sizes={phone ? "(min-width: 768px) 210px, 58vw" : "(min-width: 768px) 50vw, 92vw"}
                    className="block w-full h-auto"
                  />
                </DeviceFrame>
              </span>
              <span className="mt-3 flex items-baseline gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                <span style={{ color: "var(--c)" }}>{pad(i + 1)}</span>
                <span className="text-zinc-400 group-hover:text-zinc-200 transition-colors">{s.caption}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-600">{screens.source}</p>

      <dialog
        ref={dialogRef}
        aria-label={`${project} screenshots`}
        className="screen-lightbox"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="flex flex-col items-center gap-4 max-w-full">
          {/* Swipe left or right to step on touch screens; vertical drags
              still scroll the dialog */}
          <figure
            className={`touch-pan-y select-none ${
              phone ? "h-[min(76svh,760px)] aspect-[9/20]" : "w-[min(92vw,1200px,calc((100svh_-_9rem)*2.2))]"
            }`}
            onPointerDown={(e) => {
              swipe.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const start = swipe.current;
              swipe.current = null;
              if (!start) return;
              const dx = e.clientX - start.x;
              const dy = e.clientY - start.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
          >
            <DeviceFrame kind={kind} label={shot.path}>
              <Image
                src={shot.src}
                alt={shot.alt}
                sizes={phone ? "360px" : "92vw"}
                draggable={false}
                className="block w-full h-auto"
              />
            </DeviceFrame>
          </figure>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono text-[11px] tracking-[0.2em] uppercase text-zinc-400">
            <button type="button" onClick={() => step(-1)} className="screen-nav" aria-label="Previous screenshot">
              ←
            </button>
            <span aria-live="polite" className="text-center sm:min-w-[14rem]">
              <span style={{ color: "var(--c)" }}>
                {pad(index + 1)} / {pad(shots.length)}
              </span>{" "}
              · {shot.caption}
            </span>
            <button type="button" onClick={() => step(1)} className="screen-nav" aria-label="Next screenshot">
              →
            </button>
            <button type="button" onClick={() => dialogRef.current?.close()} className="screen-nav sm:ml-2">
              Close
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
