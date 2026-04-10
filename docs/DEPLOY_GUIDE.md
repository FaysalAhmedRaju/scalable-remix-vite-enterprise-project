# Deployment Guide (Free Tier)

Deploy this Remix SSR app for **$0/month** using one of the platforms below.
All support Node.js and streaming SSR — the core requirement for Remix.

---

## Option A — Fly.io (Recommended for SSR)

Fly.io is the best free option for a real Node.js server. You get 3 shared VMs, 160 GB outbound data, and a persistent IP.

### Step 1 — Install the Fly CLI

```bash
# macOS / Linux
curl -L https://fly.io/install.sh | sh

# Windows (PowerShell)
iwr https://fly.io/install.ps1 -useb | iex
```

### Step 2 — Sign Up and Login

```bash
fly auth signup     # Create a free account
fly auth login      # Or log in to an existing account
```

### Step 3 — Create a Dockerfile

Create `Dockerfile` in the project root:

```dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Build stage
FROM base AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["npm", "run", "start"]
```

### Step 4 — Initialise Fly App

```bash
fly launch --no-deploy
# Name your app, choose a region (iad = US East, lhr = Europe)
# Skip setting up Postgres for now
```

This creates `fly.toml` in your project root.

### Step 5 — Deploy

```bash
fly deploy
```

Your app is live at `https://your-app-name.fly.dev`.

### Connecting to GitHub Actions

1. Get your API token: `fly tokens create deploy -x 999999h`
2. Go to GitHub → your repo → Settings → Secrets → New secret
3. Name: `FLY_API_TOKEN`, Value: (paste the token)

The CI/CD pipeline (`.github/workflows/ci-cd.yml`) will auto-deploy on every push to `main`.

---

## Option B — Render.com

Render is simpler but has a 15-minute spin-down on free tier (cold starts).

### Steps

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) → New Web Service.
3. Connect your GitHub repository.
4. Configure:
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm run start`
   - **Environment:** Node
   - **Branch:** `main`
5. Click **Create Web Service**.
6. Add environment variable: `NODE_ENV=production`

Render auto-deploys on every push to `main` — no Actions config needed.

---

## Option C — Railway.app

Railway has a free $5/month credit (enough for a small SSR app).

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Create a new project
railway init

# Deploy
railway up
```

Add `railway up` to your CI/CD pipeline deploy step.

---

## Environment Variables

No matter which platform, set these variables in the platform's dashboard:

| Variable | Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Required for production optimisations |
| `PORT` | `3000` | Remix serve default (Fly uses this) |

Add secrets (API keys) **only** in the platform's secret management — never commit them to git.

---

## Custom Domain (All Platforms)

### Fly.io
```bash
fly certs add yourdomain.com
# Follow DNS instructions shown in terminal
```

### Render / Railway
Go to platform dashboard → your service → Custom Domains → Add domain.
Then update your DNS registrar with the CNAME/A record shown.

---

## Monitoring After Deploy

Once live, use these free tools:

| Tool | What it shows |
|---|---|
| [Fly.io Metrics](https://fly.io/docs/monitoring/) | CPU, memory, request count |
| [Sentry](https://sentry.io) (free tier) | JS runtime errors with stack traces |
| [PageSpeed Insights](https://pagespeed.web.dev) | Core Web Vitals (LCP, CLS, INP) |
| `fly logs` | Tail server logs in real time |

```bash
# Stream live logs from production
fly logs

# Check app status
fly status
```
