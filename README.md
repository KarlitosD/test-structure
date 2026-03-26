# Monorepo Fullstack (API + SDK + DB-first)

Base monorepo con arquitectura modular por dominio (`users`, `auth`, `billing`), PostgreSQL compartida con ownership por modulo, OpenAPI generado desde Fastify y SDK tipado generado con Orval.

## Requisitos

- Node.js 20+
- pnpm 9+
- Docker + Docker Compose

## Estructura

- `apps/api`: backend Fastify
- `apps/web`: placeholder frontend
- `apps/worker`: worker placeholder
- `packages/modules/*`: modulos por dominio (`domain`, `application`, `infrastructure`, `http`, `migrations`)
- `packages/platform`: db, event bus, jobs
- `packages/contracts`: `openapi.json`
- `packages/sdk`: SDK generado
- `tooling`: scripts de migraciones, codegen y openapi

## Primer inicio

1. Instalar dependencias:

```bash
pnpm install
```

2. Levantar servicios locales:

```bash
docker compose up -d
```

3. Sincronizar DB en contenedor (migraciones + types):

```bash
pnpm db:sync:docker
```

4. Generar OpenAPI y SDK:

```bash
pnpm openapi:generate
pnpm sdk:generate
```

5. Levantar API en desarrollo:

```bash
pnpm dev:api
```

API: `http://localhost:3000`

## Scripts utiles

- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`
- `pnpm test`
- `pnpm db:migrate`
- `pnpm db:generate-types`
- `pnpm db:sync`
- `pnpm db:migrate:docker`
- `pnpm db:generate-types:docker`
- `pnpm db:sync:docker`
- `pnpm openapi:generate`
- `pnpm sdk:generate`

## Endpoints minimos

- `GET /health`
- `GET /users`
- `GET /users/:id`
- `POST /users`
- `POST /auth/login`
- `GET /billing/invoices`

## Verificacion rapida

```bash
pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

## Notas

- `apps/web` y `apps/worker` estan como base inicial para evolucion futura.
- `packages/sdk/src/api.ts` es archivo generado y no debe editarse manualmente.
