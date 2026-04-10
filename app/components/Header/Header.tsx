/**
 * Header.tsx
 *
 * Site-wide navigation header rendered on every page (via root.tsx → <Outlet>).
 *
 * PERFORMANCE NOTE
 * ────────────────
 * This component is always in the JS bundle because it is part of the root
 * layout. Keep it lightweight — avoid importing large libraries here.
 *
 * ACCESSIBILITY
 * ─────────────
 * • `<nav>` with aria-label differentiates this nav from others on the page.
 * • `<NavLink>` adds aria-current="page" to the active link automatically.
 * • Skip-link at the top lets keyboard users jump past navigation.
 */

import { NavLink } from "@remix-run/react";
import styles from "./Header.module.css";

/** Navigation items — add new routes here, no other changes needed. */
const NAV_ITEMS = [
  { label: "Home",     to: "/"        },
  { label: "Products", to: "/products"},
] as const;

export function Header() {
  return (
    <>
      {/* Skip navigation — visible only on keyboard focus (screen reader UX) */}
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>

      <header className={styles.header}>
        <div className={styles.inner}>
          {/* Brand / logo */}
          <NavLink to="/" className={styles.brand} aria-label="Go to home page">
            <span className={styles.brandIcon} aria-hidden="true">⚡</span>
            <span>RemixApp</span>
          </NavLink>

          {/* Primary navigation */}
          <nav className={styles.nav} aria-label="Primary navigation">
            <ul className={styles.navList} role="list">
              {NAV_ITEMS.map(({ label, to }) => (
                <li key={to}>
                  {/*
                   * NavLink automatically adds className="active" (or the value
                   * returned by the function) when its `to` matches the URL.
                   * We use that to highlight the current page link.
                   */}
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      [styles.navLink, isActive ? styles.active : ""].join(" ").trim()
                    }
                    end={to === "/"} // `end` prevents "/" from matching all routes
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
