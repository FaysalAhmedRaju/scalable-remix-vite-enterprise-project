# ════════════════════════════════════════════════════════════════════════════
# Dockerfile — Multi-stage build for Remix SSR app
# ════════════════════════════════════════════════════════════════════════════
#
# WHY MULTI-STAGE?
# ────────────────
# Stage 1 (deps)    — installs ALL node_modules (including devDependencies)
# Stage 2 (builder) — builds the production bundle using dev tools
# Stage 3 (runner)  — copies only the built output + prod dependencies
#                     Final image has NO TypeScript, NO Vite, NO Jest
#                     → much smaller image (~200 MB vs ~800 MB single-stage)
#
# USAGE
# ─────
#   Build:  docker build -t scalable-remix-app .
#   Run:    docker run -p 3000:3000 scalable-remix-app
# ════════════════════════════════════════════════════════════════════════════

# ── Stage 1: install production dependencies ────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app

# Copy only manifests first — Docker layer cache skips npm ci if these
# haven't changed, making re-builds significantly faster.
COPY package*.json ./

# `--omit=dev` installs only runtime dependencies.
RUN npm ci --omit=dev

# ── Stage 2: build the application ──────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Need ALL dependencies (including devDependencies) to run `npm run build`.
COPY package*.json ./
RUN npm ci

# Copy the full source code.
COPY . .

# Build: Vite compiles TypeScript + CSS Modules → build/client + build/server
RUN npm run build

# ── Stage 3: production runtime ─────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

# Runs as a non-root user for security — principle of least privilege.
RUN addgroup --system --gid 1001 nodejs
RUN adduser  --system --uid 1001 remixuser
USER remixuser

ENV NODE_ENV=production
ENV PORT=3000

# Copy only what's needed at runtime:
COPY --from=deps    /app/node_modules ./node_modules  # prod runtime deps
COPY --from=builder /app/build        ./build          # compiled bundles
COPY --from=builder /app/package.json ./package.json   # needed for npm start

EXPOSE 3000

# Health check — platforms like Fly.io use this to know the app is ready.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

# Start the Remix SSR server.
CMD ["npm", "run", "start"]
