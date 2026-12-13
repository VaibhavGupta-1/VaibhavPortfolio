"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { motion, AnimatePresence } from "framer-motion";
import { FEATURED } from "@/components/projects/featured";
import { RESUME_URL, GITHUB_URL, LINKEDIN_URL, INSTAGRAM_URL } from "@/lib/links";
import { loadGitHubStats } from "@/lib/github";
import { warpTo, launchRocket, alienTakeover } from "@/lib/spaceEvents";

/*
 * Mission terminal: ⌘K / Ctrl+K (or the ›_ button) opens a command line
 * for the whole portfolio. Navigation warps, links open, and a few
 * commands set off the space effects. Tab completes, ↑/↓ walk history.
 */

type Line = { kind: "in" | "out" | "err" | "sys"; body: ReactNode };

const SECTIONS: Record<string, string> = {
  about: "about",
  experience: "experience",
  projects: "projects",
  achievements: "achievements",
  skills: "skills",
  certificates: "certificates",
  contact: "contact",
  signature: "finale",
};

const HELP: [string, string][] = [
  ["whoami", "who's flying this ship"],
  ["ls", "list sectors"],
  ["cd <sector>", "warp to a sector (cd projects)"],
  ["missions", "flagship projects"],
  ["open <project>", "open a project's source"],
  ["stack", "the loadout, in one breath"],
  ["stats", "live numbers from GitHub"],
  ["neofetch", "system info, the classic way"],
  ["contact", "comms channels"],
  ["ping <target>", "check the signal (ping moon)"],
  ["resume · github · linkedin", "open in a new tab"],
  ["launch", "launch a rocket"],
  ["warp", "hyperspace jump to projects"],
  ["takeover", "you were warned"],
  ["hire", "the obvious next step"],
  ["clear · exit", ""],
];

const COMMANDS = [
  "help", "whoami", "ls", "cd", "missions", "open", "stack", "resume", "github", "linkedin",
  "launch", "warp", "takeover", "hire", "sudo", "clear", "exit", "echo", "date",
  "stats", "neofetch", "contact", "ping",
];

/* One-way light time from Earth, for `ping`. */
const PING_TARGETS: Record<string, [string, number]> = {
  earth: ["earth", 0.02],
  moon: ["the moon", 1282],
  mars: ["mars (average)", 750_000],
  sun: ["the sun", 499_000],
  jupiter: ["jupiter (average)", 2_600_000],
  voyager: ["voyager 1", 85_000_000],
};

const fmtLag = (ms: number) =>
  ms < 1000 ? `${ms} ms` : ms < 60_000 ? `${(ms / 1000).toFixed(2)} s` : ms < 3_600_000 ? `${(ms / 60_000).toFixed(1)} min` : `${(ms / 3_600_000).toFixed(1)} h`;

const BOOT: Line[] = [
  { kind: "sys", body: "VG-01 mission terminal · link established" },
  { kind: "sys", body: <>Type <b className="text-[var(--accent)] font-medium">help</b> for commands. Esc to close.</> },
];

const accent = (s: string) => <span className="text-[var(--accent)]">{s}</span>;
/** A label column followed by its value, aligned across lines. */
const kv = (k: string, v: ReactNode) => (
  <span>
    <span className="inline-block w-24 text-zinc-500">{k}</span>
    {v}
  </span>
);

export default function MissionTerminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>(BOOT);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [onIntro, setOnIntro] = useState(true);

  // On phones the opener only shows on the intro (elsewhere it would cover
  // content); the footer link opens the terminal from anywhere.
  useEffect(() => {
    const update = () => setOnIntro(window.scrollY < window.innerHeight * 0.6);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    returnFocus.current?.focus?.();
  }, []);

  // ⌘K / Ctrl+K anywhere, and the space:terminal event
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) hide();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("space:terminal", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("space:terminal", show);
    };
  }, [open, show, hide]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    track("terminal-open");
    // Focus trap: anything that pulls focus out of the open dialog (a click
    // behind it, a stray Tab) sends it back to the prompt.
    const guard = (e: FocusEvent) => {
      const d = dialogRef.current;
      if (d && e.target instanceof Node && !d.contains(e.target)) inputRef.current?.focus();
    };
    document.addEventListener("focusin", guard);
    return () => document.removeEventListener("focusin", guard);
  }, [open]);

  /** Tab / Shift+Tab cycle through the dialog's controls and never leave it. */
  const trapTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || e.defaultPrevented) return;
    const d = dialogRef.current;
    if (!d) return;
    const items = Array.from(
      d.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !d.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !d.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  /** Close, then run an effect once the panel is out of the way. */
  const thenClose = (fn: () => void, delay = 220) => {
    hide();
    window.setTimeout(fn, delay);
  };

  const run = (raw: string) => {
    const text = raw.trim();
    const out: Line[] = [{ kind: "in", body: text }];
    const say = (body: ReactNode, kind: Line["kind"] = "out") => out.push({ kind, body });
    const [cmd = "", ...args] = text.split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    // Only known command names are counted, never free text.
    const known = (COMMANDS as readonly string[]).includes(cmd.toLowerCase());
    if (cmd) track("terminal-command", { cmd: known ? cmd.toLowerCase() : "unknown" });

    switch (cmd.toLowerCase()) {
      case "":
        break;
      case "help":
        HELP.forEach(([c, d]) =>
          say(
            <span className="grid grid-cols-1 sm:grid-cols-[13rem_1fr] sm:gap-3">
              {accent(c)}
              <span className="text-zinc-500 pl-4 sm:pl-0">{d}</span>
            </span>,
          ),
        );
        break;
      case "whoami":
        say("Vaibhav Gupta · Android & AI developer");
        say(<span className="text-zinc-500">Kotlin, Compose, Gemini. Currently building AGV apps at JKW Innovatics.</span>);
        break;
      case "ls":
        say(
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            {Object.keys(SECTIONS).map((s) => <span key={s}>{accent(`${s}/`)}</span>)}
          </span>,
        );
        break;
      case "cd": {
        const target = SECTIONS[arg.replace(/\/$/, "")];
        if (!arg || arg === "~" || arg === "/") {
          say("warping home…", "sys");
          thenClose(() => warpTo("intro"));
        } else if (target) {
          say(`warping to ${arg}…`, "sys");
          thenClose(() => warpTo(target));
        } else {
          say(`cd: no such sector: ${arg}. Try ls.`, "err");
        }
        break;
      }
      case "missions":
        FEATURED.forEach((p) =>
          say(
            <span className="grid grid-cols-[2.5rem_9rem_1fr] gap-2">
              <span className="text-zinc-600">{p.code}</span>
              <span style={{ color: p.color }}>{p.repo}</span>
              <span className="text-zinc-500 truncate">{p.tagline}</span>
            </span>,
          ),
        );
        say(<span className="text-zinc-600">open &lt;project&gt; for the source</span>);
        break;
      case "open": {
        const p = FEATURED.find((f) => f.repo.toLowerCase().startsWith(arg) && arg);
        if (p) {
          say(`opening ${p.repo}…`, "sys");
          window.open(p.github, "_blank", "noopener,noreferrer");
        } else {
          say(`open: unknown project "${arg}". Try missions.`, "err");
        }
        break;
      }
      case "stack":
        say("android  kotlin · compose · coroutines/flow · hilt · room · mvvm");
        say("ai       gemini · groq · structured outputs · ml kit");
        say("web      next.js · react · typescript · tailwind · three.js");
        say("cloud    firebase · supabase · github actions");
        break;
      case "stats":
        say("querying github…", "sys");
        loadGitHubStats()
          .then((s) =>
            setLines((l) => [
              ...l,
              { kind: "out", body: kv("repos", accent(String(s.totalRepos))) },
              { kind: "out", body: kv("stars", accent(String(s.totalStars))) },
              { kind: "out", body: kv("forks", accent(String(s.totalForks))) },
              { kind: "out", body: kv("languages", <span className="text-zinc-300">{s.languages.slice(0, 6).join(" · ").toLowerCase() || "—"}</span>) },
            ]),
          )
          .catch(() => setLines((l) => [...l, { kind: "err", body: "github didn't answer. Try again in a minute." }]));
        break;
      case "neofetch": {
        const years = new Date().getFullYear() - 2023;
        const rows: [string, string][] = [
          ["os", "Android · Kotlin"],
          ["host", "JKW Innovatics"],
          ["kernel", "Jetpack Compose"],
          ["uptime", `${years}+ years of shipping`],
          ["shell", "kotlin-coroutines"],
          ["ai", "gemini · groq"],
          ["missions", `${FEATURED.length} flagship · 3 internships`],
        ];
        say(
          <span className="flex gap-6 items-start">
            <pre aria-hidden="true" className="hidden sm:block text-[var(--accent)] leading-[1.15] text-[11px]">{`     _______
  .-'       '-.
=(=====VG======)=
  '-._______.-'
     orbit 01`}</pre>
            <span className="flex flex-col">
              <span>{accent("vaibhav")}@{accent("vg-01")}</span>
              <span className="text-zinc-600">-------------</span>
              {rows.map(([k, v]) => (
                <span key={k}>
                  <span className="text-[var(--accent)] inline-block w-20">{k}</span>
                  <span className="text-zinc-300">{v}</span>
                </span>
              ))}
            </span>
          </span>,
        );
        break;
      }
      case "contact":
        say("comms channels:", "sys");
        say(kv("linkedin", <a className="underline decoration-zinc-600 hover:text-[var(--accent)]" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">vaibhav-gupta</a>));
        say(kv("github", <a className="underline decoration-zinc-600 hover:text-[var(--accent)]" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">VaibhavGupta-1</a>));
        say(kv("instagram", <a className="underline decoration-zinc-600 hover:text-[var(--accent)]" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">vaibhav_gupta777</a>));
        say(<span className="text-zinc-600">or type hire to jump to the contact section</span>);
        break;
      case "ping": {
        const t = PING_TARGETS[arg || "earth"];
        if (!t) {
          say(`ping: unknown host ${arg}. Try ${Object.keys(PING_TARGETS).join(", ")}.`, "err");
          break;
        }
        const [name, oneWay] = t;
        say(`PING ${name}: 56 data bytes`, "sys");
        say(`64 bytes from ${name}: time=${fmtLag(oneWay * 2)}`);
        if (arg === "voyager") say(<span className="text-zinc-600">reply may take a while. it&apos;s been travelling since 1977.</span>);
        break;
      }
      case "resume":
        say("opening résumé…", "sys");
        window.open(RESUME_URL, "_blank", "noopener,noreferrer");
        break;
      case "github":
        say("opening github…", "sys");
        window.open(GITHUB_URL, "_blank", "noopener,noreferrer");
        break;
      case "linkedin":
        say("opening linkedin…", "sys");
        window.open(LINKEDIN_URL, "_blank", "noopener,noreferrer");
        break;
      case "launch":
        say("ignition.", "sys");
        thenClose(launchRocket);
        break;
      case "warp":
        say("spooling the drive…", "sys");
        thenClose(() => warpTo(SECTIONS[arg] ?? "projects"));
        break;
      case "takeover":
        say("unidentified craft inbound.", "err");
        thenClose(() => {
          warpTo("finale");
          window.setTimeout(alienTakeover, 1700);
        });
        break;
      case "hire":
        say("Good call. Opening a comms channel…", "sys");
        thenClose(() => warpTo("contact"), 700);
        break;
      case "sudo":
        if (arg === "hire vaibhav" || arg === "hire") {
          say("[sudo] permission granted. Obviously.", "sys");
          thenClose(() => warpTo("contact"), 900);
        } else {
          say("Nice try.", "err");
        }
        break;
      case "echo":
        say(args.join(" "));
        break;
      case "date":
        say(new Date().toString());
        break;
      case "clear":
        setLines([]);
        return;
      case "exit":
        hide();
        return;
      default:
        say(`command not found: ${cmd}. Try help.`, "err");
    }
    setLines((l) => [...l, ...out].slice(-200));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      hide();
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(input);
      if (input.trim()) setHistory((h) => [input, ...h].slice(0, 50));
      setHIndex(-1);
      setInput("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(-1, Math.min(history.length - 1, hIndex + (e.key === "ArrowUp" ? 1 : -1)));
      setHIndex(next);
      setInput(next === -1 ? "" : history[next]);
    } else if (e.key === "Tab" && !e.shiftKey) {
      // Tab completes; Shift+Tab moves focus (handled by trapTab).
      e.preventDefault();
      const [cmd, ...rest] = input.split(" ");
      if (rest.length === 0) {
        const hits = COMMANDS.filter((c) => c.startsWith(cmd.toLowerCase()));
        if (hits.length === 1) setInput(hits[0] + " ");
        else if (hits.length > 1) setLines((l) => [...l, { kind: "sys", body: hits.join("   ") }]);
      } else if (cmd === "cd" || cmd === "open") {
        const pool = cmd === "cd" ? Object.keys(SECTIONS) : FEATURED.map((f) => f.repo);
        const hit = pool.find((s) => s.toLowerCase().startsWith(rest.join(" ").toLowerCase()));
        if (hit) setInput(`${cmd} ${hit}`);
      }
    }
  };

  return (
    <>
      {/* Opener: top-left on phones (the intro HUD is top-right), bottom-right on desktop */}
      <button
        type="button"
        onClick={show}
        aria-label="Open mission terminal (Ctrl+K)"
        className={`terminal-opener fixed z-[40] left-4 top-4 sm:left-auto sm:top-auto sm:right-6 sm:bottom-6 ${onIntro ? "" : "max-sm:hidden"}`}
      >
        <span className="text-[var(--accent)]">›_</span>
        <span className="hidden sm:inline text-zinc-400">terminal</span>
        <kbd className="hidden sm:inline">⌘K</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="terminal"
            className="fixed inset-0 z-[90] flex items-start sm:items-center justify-center p-3 sm:p-6 bg-[#010302]/75"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => e.target === e.currentTarget && hide()}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              onKeyDown={trapTab}
              aria-label="Mission terminal"
              className="terminal-panel w-full max-w-2xl mt-14 sm:mt-0"
              initial={{ y: 18, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => inputRef.current?.focus()}
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-500">
                <span>
                  <span className="text-[var(--accent)]">●</span> Mission terminal · VG-01
                </span>
                <button type="button" onClick={hide} aria-label="Close terminal" className="hover:text-zinc-200 transition-colors cursor-pointer">
                  Esc
                </button>
              </div>
              <div
                ref={scrollRef}
                className="h-[52vh] sm:h-[360px] overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed"
                aria-live="polite"
              >
                {lines.map((l, i) => (
                  <div
                    key={i}
                    className={
                      l.kind === "in" ? "text-zinc-100 mt-2" :
                      l.kind === "err" ? "text-rose-300/90" :
                      l.kind === "sys" ? "text-[var(--accent)]/80" : "text-zinc-300"
                    }
                  >
                    {l.kind === "in" && <span className="text-[var(--accent)] mr-2">vg@deep-space:~$</span>}
                    {l.body}
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 px-4 py-3 border-t border-white/[0.06] font-mono text-[12.5px]">
                <span className="text-[var(--accent)] shrink-0" aria-hidden="true">vg@deep-space:~$</span>
                <span className="sr-only">Command</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  className="flex-1 min-w-0 bg-transparent outline-none text-zinc-100 caret-[var(--accent)]"
                  placeholder="help"
                />
              </label>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
