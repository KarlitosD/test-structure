FROM node:20-alpine AS base
WORKDIR /app
RUN corepack enable pnpm
COPY . .

FROM base AS dev
RUN pnpm install --no-frozen-lockfile
CMD ["pnpm", "--filter", "@monorepo/api", "dev"]

FROM base AS builder
RUN pnpm install --no-frozen-lockfile
RUN pnpm --filter @monorepo/api build

FROM node:20-alpine AS production
WORKDIR /app
RUN corepack enable pnpm
COPY --from=builder /app .
RUN pnpm install --prod --no-frozen-lockfile
CMD ["node", "apps/api/dist/server.js"]
