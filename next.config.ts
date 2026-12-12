import path from "node:path";
import type { NextConfig } from "next";
// Base path ("/VaibhavPortfolio" on GitHub Pages) lives in src/lib/site.ts so
// page metadata can use the same value.
import { BASE_PATH } from "./src/lib/site";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: BASE_PATH,
  assetPrefix: BASE_PATH,
  // Pin the project root to this folder. Otherwise Turbopack picks the
  // highest folder with a lockfile, and a stray package-lock.json in a parent
  // folder made it watch and cache the whole workspace.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
