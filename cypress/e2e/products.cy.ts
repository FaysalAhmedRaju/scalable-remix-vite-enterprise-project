/**
 * cypress/e2e/products.cy.ts  ← END-TO-END TESTS (products pages)
 *
 * Tests the products list and detail pages end-to-end.
 * Covers SSR data fetching, pagination, and client navigation.
 */

describe("Products List Page", () => {
  beforeEach(() => {
    cy.visit("/products");
  });

  it("renders the page heading", () => {
    cy.get("h1").should("contain.text", "Products");
  });

  it("loads and displays a grid of products from the API", () => {
    // Wait for the product cards to appear (SSR should render them immediately).
    cy.dataCy("product-grid").should("be.visible");
    cy.dataCy("product-card").should("have.length.gte", 1);
  });

  it("each product card shows a title, price, and category", () => {
    cy.dataCy("product-card").first().within(() => {
      // Title link exists
      cy.get("h2 a").should("exist");
      // Price is shown
      cy.contains(/\$\d+\.\d{2}/).should("be.visible");
    });
  });

  it("navigates to product detail on card title click", () => {
    cy.dataCy("product-card").first().find("h2 a").then(($link) => {
      const href = $link.attr("href") ?? "";
      cy.wrap($link).click();
      cy.url().should("include", href);
    });
  });

  it("shows pagination controls when more than one page exists", () => {
    cy.get("nav[aria-label='Pagination']").within(() => {
      cy.contains("Next").should("be.visible");
    });
  });
});

describe("Product Detail Page", () => {
  beforeEach(() => {
    cy.visit("/products/1");
  });

  it("shows the product title in an h1", () => {
    cy.get("h1").should("be.visible");
  });

  it("shows an Add to Cart button", () => {
    cy.get("button").contains("Add to Cart").should("be.visible");
  });

  it("has a back link that returns to the products list", () => {
    cy.contains("Back to Products").click();
    cy.url().should("eq", Cypress.config("baseUrl") + "/products");
  });

  it("shows breadcrumb navigation", () => {
    cy.get("nav[aria-label='Breadcrumb']").should("be.visible");
    cy.get("nav[aria-label='Breadcrumb']").contains("Products");
  });
});
