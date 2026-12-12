// Shared by next.config.ts and app metadata, so the base path is computed in
// one place. Evaluated at build time only.

/** Public origin of the deployed site. Change this for a custom domain. */
export const SITE_ORIGIN = "https://vaibhavgupta-1.github.io";

const isGithubActions = process.env.GITHUB_ACTIONS === "true";
const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const isProjectPages = Boolean(
  isGithubActions && repoName && !repoName.endsWith(".github.io")
);

/** "/VaibhavPortfolio" on GitHub Pages project sites, "" everywhere else. */
export const BASE_PATH = isProjectPages ? `/${repoName}` : "";

/** Full public URL of the site root, always ending in "/". */
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}/`;
