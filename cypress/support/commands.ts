/**
 * cypress/support/commands.ts
 *
 * Custom Cypress commands extend `cy.*` globally.
 * Define reusable actions here to avoid repetition in specs.
 *
 * Reference: https://docs.cypress.io/app/get-started/why-cypress
 */

// Example custom command — use with: cy.dataCy('product-grid')
Cypress.Commands.add("dataCy", (selector: string) => {
  return cy.get(`[data-testid="${selector}"]`);
});

// Extend Cypress chainable types so TypeScript knows about custom commands.
declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Get element by data-testid attribute.
       * @example cy.dataCy('product-grid')
       */
      dataCy(selector: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

export {};
