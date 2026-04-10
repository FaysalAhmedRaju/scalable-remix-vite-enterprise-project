/**
 * cypress/e2e/home.cy.ts  ← END-TO-END TESTS (home page)
 *
 * Cypress drives a real Chromium browser against the running server.
 * These tests confirm that the full system (SSR → hydration → interaction)
 * works end-to-end — something unit tests cannot verify.
 *
 * WHAT E2E TESTS CATCH THAT UNIT TESTS MISS
 * ──────────────────────────────────────────
 * • SSR HTML is valid and parseable before JS loads.
 * • Navigation between routes works (client-side routing).
 * • Network requests succeed in the real environment.
 * • CSS is loaded and layout is not broken.
 *
 * Reference: https://docs.cypress.io/app/get-started/why-cypress
 */

describe("Home Page", () => {
  beforeEach(() => {
    // cy.visit uses the baseUrl from cypress.config.ts (http://localhost:3000)
    cy.visit("/");
  });

  it("loads and displays the hero heading", () => {
    cy.get("h1").should("contain.text", "Scalable Remix App");
  });

  it("renders the primary navigation", () => {
    cy.get("nav[aria-label='Primary navigation']").should("be.visible");
    cy.get("nav[aria-label='Primary navigation']").contains("Home");
    cy.get("nav[aria-label='Primary navigation']").contains("Products");
  });

  it("has a working CTA link to /products", () => {
    cy.contains("a", "Browse Products").should("have.attr", "href", "/products");
  });

  it("navigates to the products page on CTA click", () => {
    cy.contains("a", "Browse Products").click();
    // Confirm URL changed — Remix client-side navigation.
    cy.url().should("include", "/products");
    cy.get("h1").should("contain.text", "Products");
  });

  it("shows all feature cards", () => {
    // 6 features defined in the route.
    cy.get("ul[role='list']").eq(1).find("li").should("have.length", 6);
  });

  it("meets basic accessibility — skip link exists", () => {
    // Tab to the skip link and confirm it points to #main-content.
    cy.get("a[href='#main-content']").should("exist");
  });
});
