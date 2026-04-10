/**
 * Header.test.tsx  — UNIT TESTS
 *
 * Tests the Header component in isolation using:
 *  • Jest        — test runner & assertion library
 *  • React Testing Library (RTL) — renders the component into jsdom
 *
 * TESTING PHILOSOPHY
 * ──────────────────
 * RTL encourages testing the way a USER interacts, not internal
 * implementation details. So we query by role, label, and text — not
 * by class names or data-testid (reserved for last resort).
 *
 * "The more your tests resemble the way your software is used,
 *  the more confidence they give you." — Kent C. Dodds
 *
 * Reference: https://testing-library.com/docs/guiding-principles
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Header } from "./Header";

/**
 * Wrap renders in MemoryRouter so NavLink / Link can resolve routes
 * without a real browser history stack.
 */
const renderHeader = (initialPath = "/") =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Header />
    </MemoryRouter>
  );

// ─── Test suite ──────────────────────────────────────────────────────────────

describe("Header", () => {
  it("renders the brand name", () => {
    renderHeader();
    // getByText throws if element not found — test fails loudly.
    expect(screen.getByText("RemixApp")).toBeInTheDocument();
  });

  it("renders all navigation links", () => {
    renderHeader();
    // Query by accessible role — confirms correct semantics, not just text.
    const nav = screen.getByRole("navigation", { name: /primary navigation/i });
    expect(nav).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /products/i })).toBeInTheDocument();
  });

  it("renders skip navigation link for accessibility", () => {
    renderHeader();
    const skipLink = screen.getByRole("link", { name: /skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    // Skip link should point to the main content anchor.
    expect(skipLink).toHaveAttribute("href", "#main-content");
  });

  it("has brand link pointing to home", () => {
    renderHeader();
    const brand = screen.getByRole("link", { name: /go to home page/i });
    expect(brand).toHaveAttribute("href", "/");
  });
});
