# Scalable Remix App

A production-ready **Remix + Vite** application demonstrating senior frontend engineering practices: SSR, code splitting, lazy loading, three-tier testing, and automated CI/CD.

---

## What This Project Demonstrates

| Concept | Implementation |
|---|---|
| **Server-Side Rendering** | `entry.server.tsx` streams HTML via `renderToPipeableStream` |
| **Code Splitting** | Each Remix route is an independent JS chunk (automatic via Vite) |
| **Tree Shaking** | Rollup removes unused exports at build time |
| **Lazy Loading** | `LazyImage` + `useIntersectionObserver` defers off-screen images |
| **Critical Rendering Path** | Scripts placed at end of `<body>`; CSS in `<head>`; fonts preconnect |
| **Unit Testing** | Jest + React Testing Library — co-located `*.test.tsx` files |
| **Integration Testing** | RTL tests cover full component subtrees (e.g. ProductCard → LazyImage) |
| **E2E Testing** | Cypress tests full user journeys against the running app |
| **CI/CD** | GitHub Actions: lint → unit tests → build → E2E → deploy |
| **Build Tool** | Vite with manual chunk splitting and chunk-size warnings |

---

## Tech Stack

- **Remix** `^2.15` — SSR framework with file-based routing and loaders
- **Vite** `^5.2` — dev server (ESM, HMR) + production bundler (Rollup)
- **React** `^18.2` — UI library
- **TypeScript** `^5.4` — full type safety across server + client
- **CSS Modules** — scoped styles, zero runtime cost
- **Jest** `^29` + **React Testing Library** `^14` — unit & integration tests
- **Cypress** `^13` — E2E tests
- **GitHub Actions** — CI/CD pipeline

---

## Project Structure

```
scalable-remix-app/
├── app/
│   ├── components/        # Reusable components (co-located with tests + CSS)
│   │   ├── Header/
│   │   ├── LazyImage/
│   │   └── ProductCard/
│   ├── hooks/             # Custom React hooks
│   ├── routes/            # File-based routing (one file = one URL)
│   ├── styles/            # Global CSS
│   ├── utils/             # Server-side data fetching
│   ├── entry.client.tsx   # Browser hydration
│   ├── entry.server.tsx   # SSR streaming
│   └── root.tsx           # Root HTML layout
├── cypress/               # E2E tests
├── docs/                  # Architecture, AI prompts, deploy guide, Git guide
├── .github/workflows/     # GitHub Actions CI/CD
├── vite.config.ts
├── jest.config.ts
└── cypress.config.ts
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full system diagram.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20` — [Download](https://nodejs.org)
- **npm** `>= 10` (bundled with Node 20)

### Install

```bash
# Clone the repo
git clone https://github.com/your-username/scalable-remix-app.git
cd scalable-remix-app

# Install dependencies (exact versions from lockfile)
npm install
```

### Development Server

```bash
npm run dev
```

Opens at `http://localhost:3000`. Vite provides instant HMR — changes to components reflect in the browser in < 50 ms without a full reload.

### What to Explore

| URL | What to look for |
|---|---|
| `http://localhost:3000` | Hero, feature cards, client-side navigation |
| `http://localhost:3000/products` | SSR product grid, lazy image loading, pagination |
| `http://localhost:3000/products/1` | Dynamic route, per-product meta/SSR, breadcrumb |
| View Source on any page | Full HTML delivered by server before JS runs |

---

## Running Tests

### Unit & Integration Tests (Jest)

```bash
# Run all tests once
npm test

# Watch mode — re-runs on file change (ideal during development)
npm run test:watch

# With coverage report
npm run test:coverage
# Coverage report opens in coverage/lcov-report/index.html
```

Tests live **next to their component** (`ComponentName.test.tsx`). This keeps them easy to find and encourages coverage as a natural part of adding features.

### End-to-End Tests (Cypress)

E2E tests require the app to be running.

```bash
# Terminal 1 — start the app
npm run dev

# Terminal 2 — open Cypress interactive runner
npm run cypress:open

# Or run headlessly (for CI or a quick check)
npm run cypress:run
```

Cypress tests live in `cypress/e2e/`. They test full user journeys: home page load, product browsing, navigation between pages.

---

## Building for Production

```bash
npm run build
```

Output:
- `build/client/` — static assets (JS chunks, CSS, fonts)
- `build/server/` — Node.js SSR server bundle

**Inspect bundle sizes:**
```bash
ls -lh build/client/assets/
```

Run locally against the production build:
```bash
npm run start
# App runs at http://localhost:3000 (production mode, no HMR)
```

---

## Deployment

See [docs/DEPLOY_GUIDE.md](docs/DEPLOY_GUIDE.md) for step-by-step instructions for:

- **Fly.io** — recommended for SSR, free tier, Docker-based
- **Render.com** — simpler setup, free tier with cold starts
- **Railway.app** — $5/month free credit

The GitHub Actions workflow (`.github/workflows/ci-cd.yml`) automatically deploys to Fly.io when code is merged to `main`, after all tests pass.

---

## CI/CD Pipeline

```
Every push triggers:

  [Lint + Typecheck]──┐
                       ├──▶ [Build (Vite)] ──▶ [E2E Cypress] ──▶ [Deploy*]
  [Jest Unit Tests] ──┘

  * Deploy only runs on main branch
```

The pipeline runs lint and unit tests **in parallel** to minimise total CI time. Build only starts if both pass. E2E tests run against the production build artefact.

---

## Advanced Git Workflows

See [docs/GIT_ADVANCED.md](docs/GIT_ADVANCED.md) for practical guides on:

- Rebasing feature branches onto `main`
- Interactive rebase (squash / fixup / reword)
- Cherry-picking individual commits across branches
- Using `git bisect` to binary-search for regression-introducing commits
- Resolving complex merge conflicts with `diff3` style
- Git hooks with Husky for pre-commit linting

---

## AI Prompts

See [docs/AI_PROMPTS.md](docs/AI_PROMPTS.md) for ready-to-use prompts for:

- Adding new routes and components in the project's style
- Generating unit and E2E tests
- Architecture design and performance audits
- Code review and documentation generation

---

## Performance Benchmarks

After `npm run build`, check bundle sizes:

| Bundle | Target size (gzipped) |
|---|---|
| `vendor-react` | ~45 kB |
| `vendor-remix` | ~15 kB |
| `root` (layout + Header) | ~3 kB |
| `_index` (home page) | ~2 kB |
| `products-index` + ProductCard | ~5 kB |

Measure real Core Web Vitals after deploy with [PageSpeed Insights](https://pagespeed.web.dev).

---

## Further Reading

- [Remix Docs](https://remix.run/docs) — Loaders, actions, file routing
- [Vite Docs](https://vitejs.dev) — Config, plugins, build optimisation
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) — Testing principles
- [Cypress Docs](https://docs.cypress.io) — E2E testing
- [Web Vitals](https://web.dev/vitals/) — LCP, CLS, INP explained
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System diagrams and design decisions
