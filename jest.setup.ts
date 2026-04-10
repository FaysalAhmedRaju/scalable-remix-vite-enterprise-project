/**
 * jest.setup.ts
 *
 * Runs once before every test suite.
 * Importing @testing-library/jest-dom extends Jest's `expect` with
 * DOM-specific matchers like:
 *   expect(el).toBeInTheDocument()
 *   expect(el).toHaveTextContent('hello')
 *   expect(el).toBeVisible()
 */
import "@testing-library/jest-dom";
