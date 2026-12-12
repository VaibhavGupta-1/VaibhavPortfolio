import * as THREE from "three";

/*
 * The hero phone's live screen, drawn into a canvas texture.
 * One cycle (CYCLE seconds):
 *   code    Kotlin typed into an editor
 *   build   gradle assembleRelease → BUILD SUCCESSFUL
 *   app     the app assembles (gauge, cards, chart); an alien beam scans it
 *   wipe    a scanline wipes back to black
 */

export const CYCLE = 15;
const T_CODE = 5.5;
const T_BUILD = 7.5;
const T_APP = 14.2;
/** When the tractor beam scans the finished app (cycle seconds). */
export const SCAN_START = 9.6;
export const SCAN_LEN = 2.8;

const W = 360;
const H = 774;

const BG = "#020504";
const MINT = "#3ddc84";
const TEAL = "#5eead4";
const LIME = "#a3e635";
const DIM = "#5d6d66";
const TEXT = "#c9d6cf";

const CODE = [
  "@Composable",
  "fun Mission(vm: OrbitViewModel) {",
  "  val state by vm.state",
  "    .collectAsStateWithLifecycle()",
  "",
  "  LazyColumn {",
  "    items(state.worlds) { w ->",
  "      WorldCard(w,",
  "        onLaunch = vm::launch)",
  "    }",
  "  }",
  "}",
];
const CODE_CHARS = CODE.reduce((n, l) => n + l.length, 0);
const KEYWORDS = new Set(["fun", "val", "by", "items"]);

const BUILD_TASKS = [
  ":app:kspReleaseKotlin",
  ":app:compileReleaseKotlin",
  ":app:dexBuilderRelease",
  ":app:minifyReleaseWithR8",
  ":app:packageRelease",
];

const CARDS = [
  { name: "RelayX", meta: "transfer · 12.4 MB/s", color: MINT },
  { name: "Maatritva", meta: "top 5 · 740 teams", color: "#f472b6" },
  { name: "Nutrimind", meta: "gemini · online", color: "#38bdf8" },
];

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

export class PhoneScreen {
  readonly texture: THREE.CanvasTexture;
  private ctx: CanvasRenderingContext2D;
  private mono = "monospace";
  private sans = "sans-serif";
  private lastT = -1;

  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    this.ctx = canvas.getContext("2d")!;
    const css = getComputedStyle(document.documentElement);
    const mono = css.getPropertyValue("--font-jetbrains").trim();
    const sans = css.getPropertyValue("--font-display").trim();
    if (mono) this.mono = `${mono}, monospace`;
    if (sans) this.sans = `${sans}, sans-serif`;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
  }

  /** Redraws at most ~25 times a second; t is the time within the cycle. */
  update(t: number, force = false) {
    if (!force && Math.abs(t - this.lastT) < 0.04) return;
    this.lastT = t;
    const c = this.ctx;
    c.fillStyle = BG;
    c.fillRect(0, 0, W, H);

    if (t < T_CODE) this.drawCode(t / T_CODE);
    else if (t < T_BUILD) this.drawBuild((t - T_CODE) / (T_BUILD - T_CODE));
    else this.drawApp(Math.min((t - T_BUILD) / 3, 1));

    if (t >= SCAN_START && t < SCAN_START + SCAN_LEN) this.drawScan((t - SCAN_START) / SCAN_LEN);
    if (t >= T_APP) this.drawWipe((t - T_APP) / (CYCLE - T_APP));

    this.drawStatusBar(t);
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }

  /* ── Pieces ─────────────────────────────────────────────── */
  private drawStatusBar(t: number) {
    const c = this.ctx;
    c.font = `500 15px ${this.mono}`;
    c.fillStyle = TEXT;
    c.textBaseline = "middle";
    c.textAlign = "left";
    const secs = Math.floor(t + 42);
    c.fillText(`T+00:${String(secs).padStart(2, "0")}`, 26, 34);
    // signal bars + battery
    c.fillStyle = TEXT;
    for (let i = 0; i < 4; i++) c.fillRect(W - 98 + i * 7, 40 - (i + 1) * 3.5, 4, (i + 1) * 3.5);
    c.strokeStyle = TEXT;
    c.lineWidth = 1.5;
    c.strokeRect(W - 60, 28, 30, 13);
    c.fillRect(W - 57, 31, 21, 7);
    c.fillRect(W - 29, 32, 2.5, 5);
  }

  private drawCode(p: number) {
    const c = this.ctx;
    // editor chrome
    c.fillStyle = "#07100c";
    c.fillRect(0, 62, W, 44);
    c.fillStyle = MINT;
    c.fillRect(22, 104, 92, 2);
    c.font = `500 14px ${this.mono}`;
    c.textBaseline = "middle";
    c.fillStyle = TEXT;
    c.fillText("Mission.kt", 26, 85);
    c.fillStyle = DIM;
    c.fillText("OrbitVM.kt", 132, 85);

    let budget = Math.floor(easeOut(p * 1.08) * CODE_CHARS);
    const lh = 30;
    const y0 = 150;
    c.font = `500 15px ${this.mono}`;
    let curX = -1;
    let curY = -1;
    CODE.forEach((line, i) => {
      const y = y0 + i * lh;
      c.fillStyle = "#2b3a33";
      c.textAlign = "right";
      c.fillText(String(i + 1), 40, y);
      c.textAlign = "left";
      if (budget <= 0) return;
      const shown = line.slice(0, budget);
      budget -= line.length;
      let x = 54;
      for (const tok of shown.split(/(\s+|[(){}.,:=<>]+)/)) {
        if (!tok) continue;
        c.fillStyle = tok.startsWith("@")
          ? LIME
          : KEYWORDS.has(tok)
            ? MINT
            : /^[A-Z]/.test(tok)
              ? TEAL
              : /^[(){}.,:=<>]+$/.test(tok)
                ? DIM
                : TEXT;
        c.fillText(tok, x, y);
        x += c.measureText(tok).width;
      }
      if (budget <= 0 || i === CODE.length - 1) {
        curX = x;
        curY = y;
      }
    });
    if (curX >= 0 && Math.floor(p * 18) % 2 === 0) {
      c.fillStyle = MINT;
      c.fillRect(curX + 2, curY - 10, 8, 20);
    }
    // gutter line
    c.fillStyle = "#0d1913";
    c.fillRect(48, 128, 1, CODE.length * lh);
  }

  private drawBuild(p: number) {
    const c = this.ctx;
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.font = `500 15px ${this.mono}`;
    c.fillStyle = MINT;
    c.fillText("$ ./gradlew assembleRelease", 26, 150);
    const done = Math.floor(clamp01(p / 0.8) * BUILD_TASKS.length);
    BUILD_TASKS.slice(0, done + 1).forEach((task, i) => {
      c.fillStyle = i < done ? DIM : TEXT;
      c.fillText(`> Task ${task}`, 26, 196 + i * 30);
    });
    // progress bar
    const prog = clamp01(p / 0.8);
    c.fillStyle = "#0d1913";
    c.fillRect(26, 380, W - 52, 4);
    c.fillStyle = MINT;
    c.fillRect(26, 380, (W - 52) * prog, 4);
    c.fillStyle = DIM;
    c.fillText(`${Math.round(prog * 100)}%  EXECUTING`, 26, 408);
    if (p > 0.82) {
      c.font = `700 22px ${this.mono}`;
      c.fillStyle = MINT;
      c.shadowColor = MINT;
      c.shadowBlur = 16;
      c.fillText("BUILD SUCCESSFUL", 26, 470);
      c.shadowBlur = 0;
      c.font = `500 14px ${this.mono}`;
      c.fillStyle = DIM;
      c.fillText("in 4s · 5 actionable tasks", 26, 502);
    }
  }

  private drawApp(p: number) {
    const c = this.ctx;
    c.textBaseline = "alphabetic";
    // title
    const tp = easeOut(p * 3);
    c.globalAlpha = tp;
    c.textAlign = "left";
    c.font = `600 12px ${this.mono}`;
    c.fillStyle = DIM;
    c.fillText("MISSION CONTROL", 26, 100 - (1 - tp) * 10);
    c.font = `700 40px ${this.sans}`;
    c.fillStyle = "#f2fbf6";
    c.fillText("Orbit", 26, 144 - (1 - tp) * 10);
    c.globalAlpha = 1;

    // gauge
    const gp = easeOut((p - 0.1) * 2.2);
    const gx = W / 2;
    const gy = 262;
    const r = 78;
    c.lineCap = "round";
    c.lineWidth = 6;
    c.strokeStyle = "#0d1913";
    c.beginPath();
    c.arc(gx, gy, r, Math.PI * 0.75, Math.PI * 2.25);
    c.stroke();
    c.strokeStyle = MINT;
    c.shadowColor = MINT;
    c.shadowBlur = 14;
    c.beginPath();
    c.arc(gx, gy, r, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * 0.87 * gp);
    c.stroke();
    c.shadowBlur = 0;
    // tick marks
    c.lineWidth = 1;
    c.strokeStyle = "#1c2b24";
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * 0.75 + (Math.PI * 1.5 * i) / 24;
      c.beginPath();
      c.moveTo(gx + Math.cos(a) * (r - 16), gy + Math.sin(a) * (r - 16));
      c.lineTo(gx + Math.cos(a) * (r - 11), gy + Math.sin(a) * (r - 11));
      c.stroke();
    }
    c.textAlign = "center";
    c.font = `700 38px ${this.sans}`;
    c.fillStyle = "#f2fbf6";
    c.fillText(String(Math.round(87 * gp)), gx, gy + 10);
    c.font = `500 11px ${this.mono}`;
    c.fillStyle = DIM;
    c.fillText("SIGNAL", gx, gy + 32);

    // cards
    c.textAlign = "left";
    CARDS.forEach((card, i) => {
      const cp = easeOut((p - 0.3 - i * 0.1) * 3);
      if (cp <= 0) return;
      const y = 380 + i * 82;
      const x = 22 + (1 - cp) * 60;
      c.globalAlpha = cp;
      c.fillStyle = "#07100c";
      c.beginPath();
      c.roundRect(x, y, W - 44, 68, 14);
      c.fill();
      c.strokeStyle = "#13221b";
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = card.color;
      c.beginPath();
      c.arc(x + 30, y + 34, 9, 0, Math.PI * 2);
      c.fill();
      c.font = `600 17px ${this.sans}`;
      c.fillStyle = "#f2fbf6";
      c.fillText(card.name, x + 54, y + 30);
      c.font = `500 12px ${this.mono}`;
      c.fillStyle = DIM;
      c.fillText(card.meta, x + 54, y + 50);
      c.fillStyle = card.color;
      c.fillText("●", x + W - 76, y + 40);
      c.globalAlpha = 1;
    });

    // chart
    const lp = clamp01((p - 0.6) * 2.5);
    if (lp > 0) {
      const x0 = 26;
      const x1 = W - 26;
      const yb = 700;
      c.strokeStyle = "#13221b";
      c.beginPath();
      c.moveTo(x0, yb);
      c.lineTo(x1, yb);
      c.stroke();
      c.strokeStyle = TEAL;
      c.lineWidth = 2;
      c.beginPath();
      const n = 40;
      for (let i = 0; i <= n * lp; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        const y = yb - 18 - 34 * (0.5 + 0.5 * Math.sin(i * 0.45) * Math.cos(i * 0.17)) - i * 0.6;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
  }

  private drawScan(p: number) {
    const c = this.ctx;
    const y = 70 + (H - 120) * p;
    const band = c.createLinearGradient(0, y - 60, 0, y + 6);
    band.addColorStop(0, "rgba(61,220,132,0)");
    band.addColorStop(1, "rgba(61,220,132,0.22)");
    c.fillStyle = band;
    c.fillRect(0, y - 60, W, 66);
    c.fillStyle = "#d9ffe9";
    c.fillRect(0, y, W, 2);
    // label
    c.fillStyle = "rgba(2,5,4,0.85)";
    c.fillRect(0, H - 92, W, 40);
    c.font = `600 13px ${this.mono}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = Math.floor(p * 10) % 2 ? MINT : "#d9ffe9";
    c.fillText("SCANNED · ORIGIN UNKNOWN", W / 2, H - 72);
  }

  private drawWipe(p: number) {
    const c = this.ctx;
    const y = H * easeOut(p);
    c.fillStyle = BG;
    c.fillRect(0, 0, W, y);
    c.fillStyle = MINT;
    c.fillRect(0, y, W, 2);
  }
}
