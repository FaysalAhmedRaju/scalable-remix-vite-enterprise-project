# Architecture

## Overview

This project follows a **layered SSR architecture** powered by Remix and Vite. Each layer has a single responsibility. The diagram below shows how a request flows from browser to server and back.

---

## System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                          BROWSER (Client)                            │
│                                                                      │
│   ┌──────────────────────────────────────────────────────────────┐   │
│   │                    React Application                         │   │
│   │                                                              │   │
│   │   ┌───────────┐   ┌─────────────┐   ┌──────────────────┐    │   │
│   │   │  root.tsx │   │ _index.tsx  │   │ products._index  │    │   │
│   │   │ (layout)  │──▶│ (home page) │   │ (product list)   │    │   │
│   │   └───────────┘   └─────────────┘   └──────────────────┘    │   │
│   │          │                                    │               │   │
│   │          ▼                                    ▼               │   │
│   │   ┌───────────┐                    ┌──────────────────┐       │   │
│   │   │  Header   │                    │  ProductCard ×N  │       │   │
│   │   │ Component │                    │  + LazyImage     │       │   │
│   │   └───────────┘                    └──────────────────┘       │   │
│   │                                             │                 │   │
│   │                                             ▼                 │   │
│   │                              ┌────────────────────────┐       │   │
│   │                              │ useIntersectionObserver│       │   │
│   │                              │  (defers image loads)  │       │   │
│   │                              └────────────────────────┘       │   │
│   └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│   JS Bundles loaded (code-split per route):                          │
│   ├── vendor-react.[hash].js  (React + ReactDOM — long cache)        │
│   ├── vendor-remix.[hash].js  (Remix runtime — long cache)           │
│   ├── root.[hash].js          (Header, global layout)                │
│   ├── _index.[hash].js        (Home page only)                       │
│   └── products-index.[hash].js (Product list + ProductCard)          │
└──────────────────────────────────────────────────────────────────────┘
                              │   ▲
             HTTP Request     │   │   Streamed HTML + JSON data
                              ▼   │
┌──────────────────────────────────────────────────────────────────────┐
│                       NODE.JS SERVER                                  │
│                                                                      │
│   entry.server.tsx                                                   │
│   ┌─────────────────────────────────────────────────────────────┐    │
│   │  renderToPipeableStream()  ← streams HTML as chunks          │    │
│   │                                                             │    │
│   │  Bot request?  → onAllReady  → full HTML (SEO-safe)         │    │
│   │  Browser req?  → onShellReady → stream (fast TTFB)          │    │
│   └─────────────────────────────────────────────────────────────┘    │
│                              │                                       │
│                    Remix calls loader()                               │
│                              ▼                                       │
│   ┌─────────────────────────────────────────────────────────────┐    │
│   │  Route Loaders  (run server-side only)                      │    │
│   │                                                             │    │
│   │  products._index.tsx → loader() → getProducts(limit, skip)  │    │
│   │  products.$id.tsx    → loader() → getProduct(id)            │    │
│   └─────────────────────────────────────────────────────────────┘    │
│                              │                                       │
│                              ▼                                       │
│   ┌─────────────────────────────────────────────────────────────┐    │
│   │  utils/api.ts  (data access layer)                          │    │
│   │                                                             │    │
│   │  getProducts() ──▶ fetch('https://dummyjson.com/products')  │    │
│   │  getProduct()  ──▶ fetch('https://dummyjson.com/products/N')│    │
│   └─────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────┘
                              │   ▲
                              ▼   │
┌──────────────────────────────────────────────────────────────────────┐
│                      EXTERNAL API                                     │
│                  dummyjson.com/products                               │
│              (free, no auth, CORS-safe from server)                  │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Vite Build Pipeline

```
Source Files (TypeScript + CSS Modules)
         │
         ▼
   ┌─────────────┐
   │    Vite     │  dev: native ESM + HMR (< 50ms reload)
   │   (Rollup   │  prod: tree-shaking + code splitting + minification
   │  under hood)│
   └──────┬──────┘
          │
    ┌─────┴──────────────────────────────────────────────────┐
    │                  Output Chunks                          │
    │                                                        │
    │  build/client/                                         │
    │  ├── assets/vendor-react.[hash].js   ~130 kB (gzipped) │
    │  ├── assets/vendor-remix.[hash].js    ~40 kB           │
    │  ├── assets/root.[hash].js            ~5 kB            │
    │  ├── assets/_index.[hash].js          ~3 kB            │
    │  ├── assets/products-index.[hash].js  ~8 kB            │
    │  └── assets/global.[hash].css         ~2 kB            │
    │                                                        │
    │  build/server/                                         │
    │  └── index.js   ← Node.js SSR server bundle            │
    └────────────────────────────────────────────────────────┘
```

**Tree Shaking in action:** If you remove the `StarRating` function from `ProductCard.tsx` and nothing else imports it, Rollup will detect zero references and exclude it from the bundle entirely.

---

## Request Lifecycle (Step by Step)

```
1. User navigates to /products
        │
2. Browser → GET /products → Node.js server
        │
3. Remix matches route: products._index.tsx
        │
4. Calls products._index.loader()
        │
5. getProducts(12, 0) → fetch('dummyjson.com/products?limit=12')
        │
6. Returns JSON data
        │
7. renderToPipeableStream(<RemixServer />) starts
        │
8. onShellReady fires → HTTP 200 starts streaming HTML
        │                (browser starts parsing immediately)
9. React renders ProductCard components with product data
        │
10. HTML chunks stream to browser as React resolves
        │
11. Browser displays content (LCP fires early)
        │
12. <Scripts /> injects JS bundle references
        │
13. Browser downloads code-split bundles in parallel
        │
14. React hydrates → event listeners attached (TTI)
        │
15. User clicks "Next" pagination link
        │
16. Remix intercepts → fetch /products?page=2&_data=... (JSON only)
        │
17. Component re-renders with new data (no full page reload)
```

---

## Folder Structure

```
scalable-remix-app/
│
├── app/                          # All application source code
│   ├── __mocks__/                # Jest file stubs
│   ├── components/               # Reusable UI components
│   │   ├── Header/               # Each component is a folder:
│   │   │   ├── Header.tsx        #   component
│   │   │   ├── Header.module.css #   scoped styles
│   │   │   └── Header.test.tsx   #   co-located unit tests
│   │   ├── LazyImage/
│   │   └── ProductCard/
│   ├── hooks/
│   │   └── useIntersectionObserver.ts
│   ├── routes/                   # File-based routing (Remix convention)
│   │   ├── _index.tsx            # → /
│   │   ├── products._index.tsx   # → /products
│   │   └── products.$id.tsx      # → /products/:id
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   └── api.ts                # Data-fetching (server-only)
│   ├── entry.client.tsx          # Browser hydration entry
│   ├── entry.server.tsx          # SSR streaming entry
│   └── root.tsx                  # Root HTML layout + ErrorBoundary
│
├── cypress/                      # E2E tests
│   ├── e2e/
│   │   ├── home.cy.ts
│   │   └── products.cy.ts
│   └── support/
│       └── commands.ts
│
├── docs/                         # Architecture, guides, prompts
│   ├── ARCHITECTURE.md           ← this file
│   ├── AI_PROMPTS.md
│   ├── DEPLOY_GUIDE.md
│   └── GIT_ADVANCED.md
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml             # GitHub Actions pipeline
│
├── vite.config.ts                # Vite + Rollup configuration
├── jest.config.ts                # Jest test runner config
├── cypress.config.ts             # Cypress E2E config
├── tsconfig.json                 # TypeScript compiler options
└── package.json
```

---

## Design Decisions

| Decision | Rationale |
|---|---|
| Remix over Next.js | File-based routing + loaders keep data-fetching co-located with routes. No `getServerSideProps` boilerplate. |
| Vite over Webpack | 10-100× faster HMR in dev; same Rollup optimisations in prod. |
| CSS Modules over Tailwind | Zero runtime cost, auto-scoped classes, no purge configuration. |
| `renderToPipeableStream` | Streaming SSR improves TTFB and LCP without changing component code. |
| IntersectionObserver hook | Avoids main-thread scroll listeners; browser-native, zero-dependency. |
| Jest + RTL + Cypress (3 layers) | Unit (fast, isolated) → Integration (component tree) → E2E (full system). |

---

## Core Web Vitals Impact

| Metric | Technique applied |
|---|---|
| **LCP** (Largest Contentful Paint) | SSR delivers above-fold HTML instantly; lazy images don't block LCP. |
| **CLS** (Cumulative Layout Shift) | `padding-top` aspect ratio on `LazyImage` reserves space before image loads. |
| **INP** (Interaction to Next Paint) | Code splitting keeps JS parse time low; hydration wrapped in `startTransition`. |
| **TTFB** (Time to First Byte) | Streaming SSR begins sending HTML before the full render is complete. |
