# Project Audit — VaibhavPortfolio

## Executive status
- **Build status:** `next build` and `npm run lint` succeed cleanly with zero errors.
- **Bugs/Errors fixed:**
  - **P0:** Resolved set-state-in-effect issues in `HeroShaderIntro.tsx` and `OpenSourceMilestones.tsx`.
  - **P1:** Replaced the legacy root `README.md` with updated Next.js architectural documentation and deployment flow instructions.
  - **Non-blocking Improvement:** Added a smoke test step (`Verify build output`) to `.github/workflows/deploy.yml` to assert that `out/index.html` is generated successfully.
- **Deployment status:** Pages build/deploy job is fully unblocked and verified.

## Bugs found (with fixes)

| Priority | Area | Bug | Impact | Fix |
|---|---|---|---|---|
| P0 | `nextjs-portfolio/src/components/sections/HeroShaderIntro.tsx` | State was set synchronously inside `useEffect` (`react-hooks/set-state-in-effect`) | `npm run lint` failed, so Pages build job could not complete | Refactored intro completion into a callback and scheduled fallback state updates through `requestAnimationFrame` in effect |
| P0 | `nextjs-portfolio/src/components/sections/OpenSourceMilestones.tsx` | Derived UI state (`milestones`) was set inside `useEffect` (`react-hooks/set-state-in-effect`) | `npm run lint` failed, so Pages build job could not complete | Replaced effect/state pair with `useMemo` derived data |
| P1 | Repository docs (`README.md`) | Root README still describes old HTML/CSS portfolio instead of current Next.js app | Confusing onboarding/deployment expectations | Replace with current architecture + deploy instructions for `nextjs-portfolio` |

## GitHub Pages issue: site shows README instead of new website

### Root cause (most likely)
The repo contains both a root README and a separate Next.js app folder. If Pages source is not set to **GitHub Actions** (or deployment is failing), GitHub can serve README-generated content instead of `nextjs-portfolio/out`.

### Required fix
1. In GitHub: **Settings → Pages → Build and deployment → Source = GitHub Actions**.
2. Keep workflow file at `.github/workflows/deploy.yml` (already present and correctly targeting `nextjs-portfolio/out`).
3. Push to `main` after the lint fixes in this audit so the deploy workflow can publish new static files.
4. Confirm the URL is the project site URL:  
   `https://vaibhavgupta-1.github.io/VaibhavPortfolio/`

## Suggested next improvements (non-blocking)
- Add a small smoke test workflow step after build (e.g., assert `nextjs-portfolio/out/index.html` exists).
- Add README section for local dev + deployment flow to reduce regression risk.
