/**
 * root.tsx  ← ROOT LAYOUT
 *
 * This is the outermost shell rendered for every URL in the application.
 * It outputs the full <html> document (head, body) and renders child routes
 * inside <Outlet />.
 *
 * CRITICAL RENDERING PATH OPTIMISATIONS HERE
 * ──────────────────────────────────────────
 * 1. <Meta />   — injects route-level <meta> tags for SEO (title, description).
 * 2. <Links />  — injects <link> tags (stylesheets, favicon).
 *                 Remix only ships the CSS needed by the current route tree
 *                 (automatic code splitting for styles).
 * 3. <Scripts /> — injects the JS bundles. Placed at end of <body> so HTML
 *                  is painted before JS is parsed (non-render-blocking).
 * 4. <ScrollRestoration /> — preserves scroll position on back/forward nav.
 *
 * ERROR BOUNDARY
 * ──────────────
 * ErrorBoundary catches unhandled errors in child routes and renders a
 * friendly fallback instead of a blank crash screen.
 */

import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
} from "@remix-run/react";
import type { LinksFunction, MetaFunction } from "@remix-run/node";

// Global stylesheet — Remix injects this as a <link> in the <head>.
import globalStyles from "~/styles/global.css?url";

/**
 * links() is a Remix convention: return an array of <link> descriptors.
 * Remix deduplicates and hoists these into <Links /> automatically.
 */
export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  },
  { rel: "stylesheet", href: globalStyles },
];

/**
 * meta() — root-level metadata applied to all pages unless overridden.
 */
export const meta: MetaFunction = () => [
  { charset: "utf-8" },
  { name: "viewport", content: "width=device-width,initial-scale=1" },
  { title: "Scalable Remix App" },
  { name: "description", content: "A production-ready Remix + Vite application" },
];

/**
 * The root layout component. Every route renders inside <Outlet />.
 */
export default function App() {
  return (
    <html lang="en">
      <head>
        {/* Injects route meta tags (title, og:image, etc.) */}
        <Meta />
        {/* Injects stylesheet <link> tags collected from all active routes */}
        <Links />
      </head>
      <body>
        {/* All child route components render here */}
        <Outlet />

        {/* Restores scroll position after client-side navigation */}
        <ScrollRestoration />

        {/* Injects the JS bundles — after body content to avoid render blocking */}
        <Scripts />
      </body>
    </html>
  );
}

/**
 * ErrorBoundary — Remix catches route errors here.
 *
 * Two error types:
 *  • Response errors (404, 403, etc.) — thrown via `throw new Response(...)` in loaders.
 *  • Unexpected JS errors            — any unhandled exception in loader/action/component.
 */
export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <html lang="en">
        <head>
          <title>{`${error.status} — ${error.statusText}`}</title>
          <Meta />
          <Links />
        </head>
        <body>
          <main className="error-page">
            <h1>{error.status}</h1>
            <p>{error.statusText}</p>
          </main>
          <Scripts />
        </body>
      </html>
    );
  }

  const message = error instanceof Error ? error.message : "Unknown error";
  return (
    <html lang="en">
      <head>
        <title>Application Error</title>
        <Meta />
        <Links />
      </head>
      <body>
        <main className="error-page">
          <h1>Something went wrong</h1>
          <p>{message}</p>
        </main>
        <Scripts />
      </body>
    </html>
  );
}
