# 🌐 Vaibhav's Portfolio Website

A premium, interactive, and highly optimized developer portfolio website built with modern technologies including Next.js, React 19, TypeScript, Tailwind CSS v4, Three.js (WebGL shaders via `@react-three/fiber`), and Framer Motion.

## 🚀 Live Demo

🔗 **[Visit the Portfolio](https://vaibhavgupta-1.github.io/VaibhavPortfolio/)**

---

## 🛠️ Tech Stack & Key Technologies

- **Framework:** [Next.js 16 (App Router)](https://nextjs.org/)
- **UI & Logic:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with a curated Dark Mode design system
- **3D & Shaders:** [Three.js](https://threejs.org/) with `@react-three/fiber` and `@react-three/drei`
- **Animations:** [Framer Motion](https://www.framer.com/motion/) for smooth interactive transitions and micro-animations
- **CI/CD:** GitHub Actions for automated static export build, linting validation, and deployment to GitHub Pages

---

## 📁 Repository Structure

```text
VaibhavPortfolio/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions deployment workflow
├── public/                     # Static assets (images, icons)
├── src/
│   ├── app/                    # Next.js App Router (pages & layout)
│   ├── components/
│   │   └── sections/           # HeroShaderIntro, OpenSourceMilestones, etc.
│   └── lib/                    # Shared utilities & state (GitHub API hook)
├── DESIGN.md                   # Design tokens, colors, glassmorphism specs
├── next.config.ts              # Next.js configuration
├── package.json                # Scripts & dependencies
├── tsconfig.json               # TypeScript configuration
├── PROJECT_AUDIT.md            # Project status and audit history
└── README.md                   # This documentation
```

---

## 💻 Local Development

Follow these steps to run the portfolio website locally:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/VaibhavGupta-1/VaibhavPortfolio.git
   cd VaibhavPortfolio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🚀 Build & Deployment Flow

This project is configured for automated static deployment via GitHub Actions to GitHub Pages.

### How it Works:
1. **GitHub Workflow:** Every push to the `main` branch triggers the GitHub Actions workflow in [deploy.yml](file://.github/workflows/deploy.yml).
2. **Build Process:**
   - Installs dependencies with `npm ci`.
   - Runs `npm run lint` to enforce code quality.
   - Runs `npm run build` to generate a static export.
   - Verifies the build output (asserting `out/index.html` exists).
   - Uploads `out` as a pages artifact and deploys it.

### Required GitHub Settings:
To ensure GitHub Pages displays the website correctly instead of rendering the root README:
1. Go to repository **Settings** on GitHub.
2. Select **Pages** under the "Code and automation" section.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

---

## 📈 Analytics (optional)

The site can report page views and a few events to [Umami](https://umami.is), which sets no cookies and collects no personal data. It is off until configured:

1. Create a free Umami Cloud account (or self-host Umami) and add a website for the portfolio's URL.
2. In this repo, open **Settings → Secrets and variables → Actions → Variables** and add `UMAMI_WEBSITE_ID` with the website id. If you self-host, also add `UMAMI_SRC` with your script URL.
3. Re-run the deploy workflow.

Events tracked: `resume-open`, `project-source`, `mission-log-open`, `terminal-open`, `terminal-command` (command name only), `warp` and `alien-takeover`. Visitors with Do Not Track on are skipped.

## 🎨 Design System

The application relies on a modern glassmorphic dark-theme design. Details on custom typography (`Outfit`, `Inter`, `Geist Mono`), custom transitions, color tokens (`zinc-950`, `violet-400`, `cyan-400`), and spacing rules are documented in [DESIGN.md](DESIGN.md).

---

## 📬 Connect With Me

- **LinkedIn:** [Vaibhav Gupta](https://www.linkedin.com/in/vaibhav-gupta-5404ba302/)
- **GitHub:** [@VaibhavGupta-1](https://github.com/VaibhavGupta-1)
- **Email:** vg1992005@gmail.com
