/**
 * routes/_index.tsx  ← HOME PAGE  (URL: /)
 *
 * In Remix file-based routing:
 *  • _index.tsx  → the index route of the parent segment (here: root = "/").
 *  • Every route file can export: loader, action, meta, links, default component.
 *
 * SSR DATA FLOW (Remix)
 * ──────────────────────
 *  1. Request hits the server.
 *  2. Remix calls `loader()` on the server — fetches any needed data.
 *  3. Renders the component to HTML on the server with that data.
 *  4. Ships HTML + serialised loader data to the browser.
 *  5. React hydrates in the browser; `useLoaderData()` returns the same data.
 *
 * This page is static (no loader needed) to keep the example focused.
 * The /products route demonstrates the full loader → SSR flow.
 */

import { Link } from "@remix-run/react";
import type { MetaFunction } from "@remix-run/node";
import { Header } from "~/components/Header/Header";
import styles from "./index.module.css";

/** Override the root meta for this specific route. */
export const meta: MetaFunction = () => [
  { title: "Home — Scalable Remix App" },
  { name: "description", content: "A production-ready Remix + Vite starter with SSR, lazy loading, and testing." },
];

export default function Index() {
  return (
    <>
      <Header />

      <main id="main-content" className={styles.main}>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.badge}>Senior FE Architecture</span>

            <h1 className={styles.heading}>
              Scalable Remix App
              <span className={styles.headingAccent}> with Vite</span>
            </h1>

            <p className={styles.subheading}>
              A production-ready starter demonstrating SSR, lazy loading, code splitting,
              unit testing with Jest, E2E testing with Cypress, and CI/CD with GitHub Actions.
            </p>

            <div className={styles.cta}>
              <Link to="/products" className={styles.ctaPrimary}>
                Browse Products →
              </Link>
              <a
                href="https://remix.run/docs"
                className={styles.ctaSecondary}
                target="_blank"
                rel="noopener noreferrer"
              >
                Remix Docs ↗
              </a>
            </div>
          </div>
        </section>

        {/* Feature highlights */}
        <section className={styles.features} aria-labelledby="features-heading">
          <h2 id="features-heading" className={styles.sectionTitle}>
            What's included
          </h2>

          <ul className={styles.featureGrid} role="list">
            {FEATURES.map((f) => (
              <li key={f.title} className={styles.featureCard}>
                <span className={styles.featureIcon} aria-hidden="true">{f.icon}</span>
                <strong className={styles.featureTitle}>{f.title}</strong>
                <p className={styles.featureDesc}>{f.desc}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}

// ─── Static data (no fetch needed) ──────────────────────────────────────────

const FEATURES = [
  {
    icon: "⚡",
    title: "Vite + Remix",
    desc: "Instant HMR in dev, optimised Rollup bundles in production.",
  },
  {
    icon: "🖥️",
    title: "Server-Side Rendering",
    desc: "Pages load with full HTML — great for SEO and perceived performance.",
  },
  {
    icon: "✂️",
    title: "Code Splitting",
    desc: "Each route is a separate JS chunk. Users only download what they visit.",
  },
  {
    icon: "🖼️",
    title: "Lazy Images",
    desc: "IntersectionObserver defers off-screen image requests until needed.",
  },
  {
    icon: "🧪",
    title: "Jest + RTL",
    desc: "Unit and integration tests with coverage thresholds enforced in CI.",
  },
  {
    icon: "🔁",
    title: "Cypress E2E",
    desc: "Full user journey tests against the running application.",
  },
] as const;
