/**
 * entry.client.tsx  ← CLIENT ENTRY POINT
 *
 * This file runs ONLY in the browser after the HTML has been delivered by
 * the server (SSR). Its job is to "hydrate" the static HTML — attaching
 * React's event listeners so the page becomes interactive.
 *
 * HYDRATION vs CSR
 * ────────────────
 * Server renders HTML → browser displays it instantly (fast First Paint).
 * React then hydrates → attaches event listeners (Time to Interactive).
 * This pattern is the core of SSR + hydration in Remix.
 *
 * `startTransition` wraps hydration so React can prioritise urgent updates
 * (e.g. user clicks) over the hydration work itself.
 */

import { RemixBrowser } from "@remix-run/react";
import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";

startTransition(() => {
  hydrateRoot(
    document,
    // StrictMode runs every effect twice in dev to catch side-effect bugs.
    <StrictMode>
      <RemixBrowser />
    </StrictMode>
  );
});
