/**
 * vite.config.ts
 *
 * Vite is the build tool that replaces Webpack in this stack.
 * It uses native ES modules in development (instant HMR) and
 * Rollup under the hood for production bundles.
 *
 * KEY OPTIMISATIONS CONFIGURED HERE
 * ─────────────────────────────────
 * 1. Code Splitting  — Remix automatically generates async route chunks.
 *    Each route becomes its own JS bundle loaded only when navigated to.
 *
 * 2. Tree Shaking    — Rollup (Vite's bundler) eliminates dead code via
 *    static ES-module analysis. Keep imports specific (no `import *`).
 *
 * 3. Manual Chunks   — vendor libraries (react, react-dom) are separated
 *    into a `vendor` chunk so they are cached independently of app code.
 *
 * 4. SSR             — Remix handles SSR; Vite compiles a separate server
 *    bundle (`build/server/index.js`) from the same source.
 *
 * Reference: https://vitejs.dev/config/
 */

import { vitePlugin as remix } from "@remix-run/dev";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    remix({
      // Future flags keep the app forward-compatible with upcoming Remix v3.
      future: {
        v3_fetcherPersist: true,
        v3_relativeSplatPath: true,
        v3_throwAbortReason: true,
      },
    }),
    // Resolve TypeScript path aliases (e.g. ~/components) automatically.
    tsconfigPaths(),
  ],

  build: {
    rollupOptions: {
      output: {
        /**
         * Manual chunk strategy
         * ─────────────────────
         * Separating vendor code means users only re-download your app
         * code on each deploy, not the entire React runtime.
         */
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/react-dom")) {
            return "vendor-react";
          }
          if (id.includes("node_modules/@remix-run")) {
            return "vendor-remix";
          }
        },
      },
    },

    /**
     * Sourcemaps in production let you debug minified errors (e.g. in Sentry)
     * without shipping readable source to the browser.
     */
    sourcemap: true,

    /**
     * Warn when a chunk exceeds 500 kB so that bundle bloat is caught in CI.
     */
    chunkSizeWarningLimit: 500,
  },

  /**
   * Performance: Pre-bundle heavy deps so Vite's dev server doesn't
   * re-transform them on every cold start.
   */
  optimizeDeps: {
    include: ["react", "react-dom", "@remix-run/react"],
  },
});
