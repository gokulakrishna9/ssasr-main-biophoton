/// <reference types="vitest" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

// Serves ./assets/images at /assets/images/<file> in dev/preview and copies it into dist/ on build.
function siteImages(): Plugin {
  const dir = path.resolve(process.cwd(), "assets/images");
  const prefix = "/assets/images/";
  const serve = (req: { url?: string }, res: any, next: () => void) => {
    const url = (req.url ?? "").split("?")[0];
    if (!url.startsWith(prefix)) return next();
    const file = path.join(dir, path.normalize(decodeURIComponent(url.slice(prefix.length))));
    if (!file.startsWith(dir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
    const types: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml" };
    res.setHeader("Content-Type", types[path.extname(file).toLowerCase()] ?? "application/octet-stream");
    res.end(fs.readFileSync(file));
  };
  return {
    name: "ssasr-site-images",
    configureServer(server) {
      server.middlewares.use(serve);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serve);
    },
    generateBundle() {
      if (!fs.existsSync(dir)) return;
      for (const name of fs.readdirSync(dir)) {
        if (name.startsWith(".") || name.endsWith(".md")) continue;
        this.emitFile({ type: "asset", fileName: `assets/images/${name}`, source: fs.readFileSync(path.join(dir, name)) });
      }
    },
  };
}

// The deployment base path comes from a single value: VITE_BASE_PATH (default "/").
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react(), siteImages()],
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/setupTests.ts"],
    },
  };
});

