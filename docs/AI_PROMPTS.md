# AI Prompts for This Project

Copy-paste these prompts into any AI assistant (Claude, ChatGPT, Copilot Chat)
to generate high-quality, project-specific code and documentation.

---

## General Development Prompts

### Add a New Route

```
I have a Remix + Vite project with file-based routing.
The app uses TypeScript, CSS Modules, and this api.ts utility: [paste api.ts]

Create a new route file at app/routes/categories._index.tsx that:
- Has a loader() function that fetches a list of categories (add a getCategories()
  function to api.ts)
- Renders a responsive grid of category cards
- Includes meta() for SEO
- Exports a named ErrorBoundary for this route
- Co-located CSS Module

Follow the same pattern as products._index.tsx.
```

### Add a New Component

```
I'm working in a Remix + Vite project using TypeScript and CSS Modules.
Existing components follow this pattern:
- ComponentName/ComponentName.tsx
- ComponentName/ComponentName.module.css
- ComponentName/ComponentName.test.tsx

Create a <SearchBar> component that:
- Accepts `onSearch: (query: string) => void` and `placeholder?: string` props
- Debounces the input by 300ms before calling onSearch
- Uses a custom useDebouncedValue hook in ~/hooks/useDebouncedValue.ts
- Is fully accessible (label, role, aria-* attributes)
- Has Jest/RTL tests covering: render, typing triggers onSearch after delay,
  clearing the input calls onSearch with empty string
```

### Optimise a Component for Performance

```
Review this React component for performance bottlenecks and suggest improvements:
[paste component code]

Focus on:
1. Unnecessary re-renders (missing useMemo, useCallback, React.memo)
2. Expensive computations that should be memoised
3. Event handler references that change on every render
4. Any patterns that would cause layout thrashing in the browser

Explain WHY each optimisation helps, not just what to change.
```

---

## Testing Prompts

### Generate Unit Tests

```
Write Jest + React Testing Library tests for this component:
[paste component code]

Requirements:
- Test file location: same folder as component (ComponentName.test.tsx)
- Use MemoryRouter wrapper if the component uses Link or NavLink
- Query elements by role and accessible name (not class names or test IDs)
- Cover: renders correctly, user interaction, edge cases (empty data, error state)
- Include one snapshot test
- Mock any external API calls with jest.fn()
- Add a comment above each describe/it block explaining WHY that behaviour matters
```

### Generate Cypress E2E Tests

```
Write Cypress E2E tests for this user journey:
"User visits /products, searches for 'phone', sees filtered results,
clicks on a product, sees the detail page, then navigates back."

The app runs at http://localhost:3000.
Custom commands are defined in cypress/support/commands.ts:
- cy.dataCy(selector) → cy.get('[data-testid=selector]')

Cover:
- Page load (assert heading and product grid visible)
- Search interaction (type → results update)
- Navigation to detail page (assert URL change + h1 content)
- Back navigation (assert URL returns to /products)
- Network failure case (intercept API, force 500, assert error message)
```

---

## Architecture Prompts

### Design a New Feature

```
I need to add a shopping cart to my Remix + Vite app.
Current stack: Remix, TypeScript, CSS Modules, Vite, Jest, Cypress.
No backend database yet — use localStorage for persistence.

Design the feature covering:
1. State management approach (Remix fetchers? Context? Zustand?)
2. Where cart state lives and why (server session vs client storage)
3. File structure for new files
4. How to add items (product detail page) and view cart (cart route)
5. How to test cart logic (unit tests for utils, E2E for full flow)
6. Performance considerations (cart icon re-render on every page)

Give me a concrete implementation plan with code snippets, not just advice.
```

### Performance Audit

```
Here is my Remix route file:
[paste route code]

And here is my Vite config:
[paste vite.config.ts]

Identify all performance issues and rank them by impact on Core Web Vitals
(LCP, CLS, INP, TTFB). For each issue explain:
- What the problem is
- Which Web Vital it harms
- How to fix it with concrete code changes
```

---

## Code Review Prompts

### Review a Pull Request

```
Review this code change as a senior frontend engineer. The project uses:
Remix, TypeScript, Vite, Jest, Cypress, CSS Modules.

[paste diff]

Check for:
1. Security issues (XSS, injection, exposed secrets)
2. Accessibility (aria roles, keyboard nav, focus management)
3. Performance (bundle size impact, unnecessary renders, blocking resources)
4. Test coverage gaps
5. TypeScript type safety (any types, missing generics)
6. Naming and clarity

Be specific. Reference line numbers. Suggest concrete alternatives.
```

### Explain Unfamiliar Code

```
Explain this Remix pattern to me as if I'm a React developer who hasn't
used Remix before:

[paste loader + useLoaderData usage]

Cover:
- What runs on the server vs the browser
- How data gets from the loader to the component
- What happens during client-side navigation (does loader run again?)
- How errors in the loader are handled
```

---

## Documentation Prompts

### Generate a CHANGELOG Entry

```
Generate a CHANGELOG.md entry for these Git commits:
[paste: git log --oneline -20]

Format: Keep a Changelog (https://keepachangelog.com)
Group into: Added, Changed, Fixed, Removed, Security.
Use plain language — write for a developer reading the changelog to decide
whether to upgrade. No internal jargon.
```

### Write a README Section

```
Write the "Getting Started" section of a README for this project:
[paste package.json scripts]

Audience: a mid-level developer who knows React but hasn't used Remix or Vite.
Cover: prerequisites, install, dev server, running tests (unit + E2E),
building for production. Include every command as a code block.
Estimated reading time: under 3 minutes.
```
