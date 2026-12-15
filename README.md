# VG-01 · Deep-space portfolio

The portfolio of **Vaibhav Gupta**, Android & AI developer. It's built as a deep-space mission console: a 3D phone in orbit, projects as a solar system, a working command-line terminal, warp jumps between sections, and the occasional alien visit.

🔗 **[Live site](https://vaibhavgupta-1.github.io/VaibhavPortfolio/)**

---

## What's in it

| Sector | What you'll find |
|---|---|
| Intro | A WebGL planet horizon, an alien signal decoding on screen, and the résumé link |
| Hero | A titanium phone in orbit, with satellites and a tractor beam; its screen cycles code → build → app |
| 01 · About | Education, focus and live GitHub numbers |
| 02 · Experience | An interactive orbit of every role (drag it, click a node) plus a plain log |
| 03 · Projects | Four flagship projects as planets around a star; each opens a dossier and a full **mission log** case study |
| 04 · Achievements | A live GitHub contribution graph, open-source work and hackathons |
| 05 · Skills | Ship-module blocks and a monolith that decodes itself |
| 06 · Certificates | Verifiable credentials |
| Finale | Your name decodes, falls apart under real physics (matter-js) and gets rebuilt by a warehouse robot, unless a UFO takes it first |

### The mission terminal

Press **⌘K / Ctrl+K** (or the `›_ terminal` button) for a command line that drives the whole site:

```text
help          all commands             cd <sector>    warp to a section
missions      flagship projects        open <name>    open a project's source
stats         live GitHub numbers      neofetch       system info
contact       comms channels           ping moon      light-lag to the moon
launch        launch a rocket          takeover       you were warned
resume · github · linkedin · hire · sudo hire vaibhav · clear · exit
```

Tab completes, ↑/↓ walk history, and keyboard focus stays inside the terminal while it's open.

### Mission logs

`/missions/<project>/` holds a short case study for each flagship project: the brief, screenshots, the approach, the hardest technical decision, the architecture, the outcome and the stack. They're written from each repo's README and live in [`src/components/projects/missionLogs.ts`](src/components/projects/missionLogs.ts).

The screenshots come from the running apps (the Android ones on a Pixel 8 emulator, NutriMind in Chrome). They're WebP files in [`src/assets/screens/`](src/assets/screens/), listed in [`screens.ts`](src/components/projects/screens.ts), and open full size in a lightbox. Each dossier on the home page previews them and links straight to that project's screens.

---

## Tech stack

- **Next.js 16** (App Router, static export) · **React 19** · **TypeScript**
- **Tailwind CSS v4**
- **Three.js** with `@react-three/fiber` and `drei`: custom GLSL planet shaders, the orbiting phone, the starfield
- **Framer Motion** for transitions, **matter-js** (lazy-loaded) for the finale physics
- **next/og** for the link-preview image, generated at build time
- **GitHub Actions** → **GitHub Pages**

Performance notes: 3D scenes pause when off screen, reduced-motion users get static versions, and each scene caps its frame delta so animations never jump.

---

## Project structure

```text
src/
├── assets/screens/            # project screenshots (WebP), one folder per project
├── app/
│   ├── page.tsx               # the whole one-page portfolio
│   ├── missions/[slug]/       # case-study pages (static params)
│   ├── og.png/                # link-preview image (route handler)
│   ├── not-found.tsx          # "Lost in deep space" 404
│   ├── sitemap.ts · robots.ts
│   └── layout.tsx             # metadata, JSON-LD, fonts, analytics
├── components/
│   ├── canvas/                # hero phone scene and its screen texture
│   ├── projects/              # solar system, featured data, mission logs, screens
│   ├── sections/              # page sections
│   ├── space/                 # background, warp, terminal, aliens, finale
│   └── ui/                    # sector panels, orbital timeline, buttons
└── lib/                       # site URL, links, GitHub data, events, analytics
```

---

## Local development

```bash
git clone https://github.com/VaibhavGupta-1/VaibhavPortfolio.git
cd VaibhavPortfolio
npm install
npm run dev        # http://localhost:3000
```

`npm run build` writes the static site to `out/`. `npm run lint` must pass before a deploy.

---

## Deployment

Every push to `main` runs [`deploy.yml`](.github/workflows/deploy.yml): `npm ci` → lint → build → upload `out/` → deploy to GitHub Pages. The base path (`/VaibhavPortfolio`) is added automatically when building on GitHub Actions; see [`src/lib/site.ts`](src/lib/site.ts). To move to a custom domain, change `SITE_ORIGIN` there.

In the repo's **Settings → Pages**, the source must be **GitHub Actions**.

The previous (pre-space) design is kept under the git tag `v1-classic`.

---

## Analytics (optional)

The site can report page views and a few events to [Umami](https://umami.is), which sets no cookies and collects no personal data. It is off until configured:

1. Create a free Umami Cloud account and click **Add website**.
2. For **Domain**, enter only the hostname: `vaibhavgupta-1.github.io`. Leave out `https://` and the `/VaibhavPortfolio` path; Umami rejects or mismatches full URLs.
3. Copy the **Website ID** from the website's settings.
4. In this repo, open **Settings → Secrets and variables → Actions → Variables** and add `UMAMI_WEBSITE_ID` with that id. If you self-host Umami, also add `UMAMI_SRC` with your script URL.
5. Re-run the deploy workflow.

Events tracked: `resume-open`, `project-source`, `mission-log-open`, `screens-open`, `terminal-open`, `terminal-command` (command name only, never free text), `warp` and `alien-takeover`. Visitors with Do Not Track on are skipped.

---

## Design

Dark deep-space palette with a single green accent (`#3ddc84`), Space Grotesk for display and JetBrains Mono for HUD labels. Panels are sharp-cornered with etched corner brackets and "Sector 0X" labels. [DESIGN.md](DESIGN.md) documents the earlier v1 design.

---

## Contact

- **LinkedIn:** [Vaibhav Gupta](https://www.linkedin.com/in/vaibhav-gupta-5404ba302/)
- **GitHub:** [@VaibhavGupta-1](https://github.com/VaibhavGupta-1)
- **Email:** vg1992005@gmail.com
