/**
 * jest.config.ts
 *
 * Jest is configured to:
 *  • Use ts-jest so TypeScript files are transpiled on the fly.
 *  • Use jsdom as the test environment (simulates a real browser DOM).
 *  • Map the ~/  path alias so imports mirror the app source.
 *  • Ignore CSS/image imports with identity-obj-proxy / stub files.
 *
 * Reference: https://jestjs.io/docs/configuration
 */

import type { Config } from "jest";

const config: Config = {
  // ts-jest preset transpiles TS without a separate Babel step.
  preset: "ts-jest",

  // jsdom gives Jest a simulated browser environment (window, document, etc.)
  testEnvironment: "jest-environment-jsdom",

  // Run this file before every test suite to load @testing-library/jest-dom
  // matchers (e.g. toBeInTheDocument, toHaveClass).
  setupFilesAfterFramework: ["<rootDir>/jest.setup.ts"],

  // Tell Jest where to find tests.
  testMatch: ["**/__tests__/**/*.{ts,tsx}", "**/*.test.{ts,tsx}"],

  // Module name mapper — mirrors tsconfig paths + handles static assets.
  moduleNameMapper: {
    "^~/(.*)$": "<rootDir>/app/$1",
    // CSS Modules return an object where every class name === its key.
    "\\.module\\.(css|scss)$": "identity-obj-proxy",
    // Non-module CSS / images are stubbed out.
    "\\.(css|png|jpg|svg|gif)$": "<rootDir>/app/__mocks__/fileMock.ts",
  },

  // Collect coverage from app source only.
  collectCoverageFrom: [
    "app/**/*.{ts,tsx}",
    "!app/**/*.d.ts",
    "!app/entry.{client,server}.tsx",
  ],

  // Coverage thresholds — CI will fail if coverage drops below these.
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};

export default config;
