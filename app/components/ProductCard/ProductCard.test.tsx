/**
 * ProductCard.test.tsx  — UNIT + INTEGRATION TESTS
 *
 * Tests cover:
 *  1. Rendering — does the card display correct product data?
 *  2. Accessibility — is the rating announced to screen readers?
 *  3. Navigation — does the title link point to the right route?
 *
 * INTEGRATION ASPECT
 * ──────────────────
 * ProductCard renders LazyImage which uses useIntersectionObserver.
 * IntersectionObserver doesn't exist in jsdom, so our hook falls back
 * to `setIsIntersecting(true)` — the real image is shown in tests.
 * This tests the component chain, not mocks.
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ProductCard } from "./ProductCard";
import type { Product } from "~/utils/api";

/** Fixture — deterministic test data, no network required. */
const MOCK_PRODUCT: Product = {
  id: 1,
  title: "iPhone 9",
  description: "An apple mobile which is nothing like apple",
  price: 549,
  thumbnail: "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg",
  category: "smartphones",
  rating: 4.69,
};

const renderCard = (product = MOCK_PRODUCT) =>
  render(
    <MemoryRouter>
      <ProductCard product={product} />
    </MemoryRouter>
  );

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("ProductCard", () => {
  it("renders the product title", () => {
    renderCard();
    expect(screen.getByText("iPhone 9")).toBeInTheDocument();
  });

  it("renders the product price formatted to 2 decimal places", () => {
    renderCard();
    // $549.00 — aria-label carries the text for screen readers AND the span text.
    expect(screen.getByText("$549.00")).toBeInTheDocument();
  });

  it("renders the category badge", () => {
    renderCard();
    expect(screen.getByText("smartphones")).toBeInTheDocument();
  });

  it("renders the product description", () => {
    renderCard();
    expect(
      screen.getByText("An apple mobile which is nothing like apple")
    ).toBeInTheDocument();
  });

  it("has an accessible rating label", () => {
    renderCard();
    const ratingEl = screen.getByLabelText(/rating: 4.69 out of 5/i);
    expect(ratingEl).toBeInTheDocument();
  });

  it("title link navigates to the product detail route", () => {
    renderCard();
    const link = screen.getByRole("link", { name: /iphone 9/i });
    expect(link).toHaveAttribute("href", "/products/1");
  });

  it("renders a product image with correct alt text", () => {
    renderCard();
    const img = screen.getByRole("img", { name: /iphone 9 thumbnail/i });
    expect(img).toBeInTheDocument();
  });

  it("matches snapshot", () => {
    const { container } = renderCard();
    expect(container.firstChild).toMatchSnapshot();
  });
});
