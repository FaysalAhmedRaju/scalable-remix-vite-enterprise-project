/**
 * cypress.config.ts
 *
 * Cypress is our End-to-End (E2E) test runner.
 * It drives a real Chromium browser against the running dev/preview server,
 * giving us confidence that the full request → render → interaction cycle works.
 *
 * Reference: https://docs.cypress.io/app/get-started/why-cypress
 */

import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    // Base URL — Cypress prepends this to every cy.visit('/products') call.
    baseUrl: "http://localhost:3000",

    // Where test specs live.
    specPattern: "cypress/e2e/**/*.cy.{ts,tsx}",

    // Support file loaded before every spec (custom commands, global setup).
    supportFile: "cypress/support/commands.ts",

    // Keep videos off in local dev; enable in CI via env vars if needed.
    video: false,

    // Screenshot on failure — useful for CI artefact uploads.
    screenshotOnRunFailure: true,
    screenshotsFolder: "cypress/screenshots",

    // Viewport matches common laptop resolution.
    viewportWidth: 1280,
    viewportHeight: 720,
  },
});
