# Arquitectura unificada del monorepo

Documento unico de referencia para el proyecto. Unifica:

- decisiones de stack tecnologico,
- arquitectura elegida,
- estructura de carpetas,
- flujos de DB/OpenAPI/SDK,
- reglas de dependencias,
- y rationale tecnico.

---

## 1) Objetivo y alcance

Construir un monorepo fullstack con:

- backend monolito modular,
- frontend desacoplado por SDK,
- DB PostgreSQL compartida con ownership por modulo,
- tipado end-to-end,
- tooling reproducible y orientado a build,
- arquitectura preparada para evolucion futura.

Alcance de este documento:

- desarrollo local con Docker,
- decisiones de arquitectura y estructura de codigo,
- flujos de migraciones, codegen de DB y generacion de contrato OpenAPI + SDK.

Produccion en Kubernetes (k3s) queda fuera de detalle operativo (lo gestiona infra), pero esta arquitectura es compatible.

---

## 2) Principios arquitectonicos

1. **Modularidad real por dominio**: `users`, `auth`, `billing`, etc. con limites claros.
2. **DB compartida con ownership**: cada modulo es dueno de sus tablas/migraciones.
3. **Contrato explicito de API**: OpenAPI como fuente de verdad para integracion.
4. **SDK generado, no manual**: frontend consume cliente tipado, no `fetch` ad hoc.
5. **Boundaries estrictos**: reglas de dependencia simples y auditables.
6. **Simplicidad operativa**: evitar infraestructura innecesaria en fase inicial.
7. **Evolucion progresiva**: preparada para crecer sin reescritura total.

---

## 3) Decisiones ejecutivas

### 3.1 Decision de arquitectura activa

Se adopta **Opcion A: modulos autocontenidos por dominio**.

Cada modulo contiene sus capas internas (`domain`, `application`, `infrastructure`, `http`) y sus migraciones.

### 3.2 Opcion alternativa evaluada

Se evaluo **Opcion B: hexagonal estricta separada por paquetes tecnicos (`core`, `infra`, `db`)**.

No se adopta por ahora por mayor friccion para ubicar codigo por dominio y mayor overhead inicial.

### 3.3 Motivo principal de la eleccion

Con frontend dentro del mismo monorepo, la cohesion por dominio de Opcion A mejora:

- trazabilidad backend <-> frontend,
- velocidad de implementacion,
- mantenibilidad para equipos pequenos/medianos,
- posibilidad de extraer modulos a futuro si hiciera falta.

---

## 4) Stack final acordado

- Runtime: **Node.js**
- Monorepo: **pnpm workspaces**
- Backend HTTP: **Fastify**
- Schemas/tipado HTTP: **TypeBox** + `@fastify/type-provider-typebox`
- OpenAPI generation: `@fastify/swagger`
- API docs UI: **Scalar** (`@scalar/fastify-api-reference`)
- Base de datos: **PostgreSQL**
- Query builder: **Kysely**
- Driver PostgreSQL para Kysely: **pg**
- Migraciones: **Kysely Migrator** (`db.schema`, TypeScript)
- DB type generation: **kysely-codegen**
- Event bus interno: **mqemitter**
- Jobs/colas: **pg-boss**
- Config por entorno: **dotenv**
- Testing: **Vitest** (+ `fastify.inject`)
- Lint/style: **neostandard** (`ts: true`, `semi: true`)
- Contenedores local dev: **Docker Compose**

---

## 5) Rationale clave por tecnologia

### 5.1 Fastify + TypeBox

- alto rendimiento,
- ecosistema maduro,
- schemas reutilizables para validacion y OpenAPI,
- testing simple con `inject()`.

### 5.2 Scalar en lugar de Swagger UI

- UI mas moderna,
- mejor DX para exploracion de endpoints,
- integra bien con Fastify.

### 5.3 Kysely + pg

- Kysely abstrae el driver, por lo que ventajas ergonomicas de postgres.js pierden peso,
- `pg` es muy estable y ampliamente adoptado,
- flujo DB-first limpio con migraciones + codegen.

### 5.4 mqemitter

- pub/sub interno simple para desacoplar side effects,
- wildcard topics,
- camino de evolucion a `mqemitter-redis` si hay despliegue distribuido.

### 5.5 pg-boss

- no requiere Redis,
- usa PostgreSQL existente,
- soporta scheduling, retries y delayed jobs,
- encaja mejor que Graphile Worker para el contexto actual.

### 5.6 Vitest + neostandard

- Vitest: velocidad, TS nativo y API familiar,
- neostandard: simple, moderno (ESLint 9 flat config), alineado con ecosistema Fastify.

---

## 6) Estructura del monorepo (objetivo)

```txt
repo/
├── apps/
│   ├── api/                         # backend entrypoint
│   │   ├── src/
│   │   │   ├── app.ts               # buildApp() sin listen
│   │   │   ├── server.ts            # bootstrap real
│   │   │   ├── plugins/
│   │   │   │   ├── scalar.ts
│   │   │   │   └── jobs.ts
│   │   │   └── modules/
│   │   │       ├── users.ts
│   │   │       ├── auth.ts
│   │   │       └── billing.ts
│   │   ├── __tests__/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── web/                         # frontend
│   │   ├── src/
│   │   ├── public/
│   │   └── package.json
│   │
│   └── worker/                      # opcional: procesos dedicados
│       ├── src/
│       └── package.json
│
├── packages/
│   ├── modules/
│   │   ├── users/
│   │   │   ├── src/
│   │   │   │   ├── domain/
│   │   │   │   ├── application/
│   │   │   │   ├── infrastructure/
│   │   │   │   ├── http/
│   │   │   │   └── index.ts
│   │   │   ├── migrations/
│   │   │   │   └── users_001_create_table.ts
│   │   │   └── package.json
│   │   ├── auth/
│   │   └── billing/
│   │
│   ├── platform/                    # capa tecnica compartida
│   │   ├── db/
│   │   │   ├── client.ts
│   │   │   ├── database.ts
│   │   │   └── schema.generated.ts
│   │   ├── events/
│   │   │   └── mqemitter.ts
│   │   ├── jobs/
│   │   │   └── pg-boss.ts
│   │   └── package.json
│   │
│   ├── contracts/
│   │   ├── openapi.json
│   │   └── package.json
│   │
│   ├── sdk/
│   │   ├── src/api.ts
│   │   └── package.json
│   │
│   ├── web-ui/
│   │   ├── users/
│   │   ├── auth/
│   │   └── package.json
│   │
│   └── shared/
│       └── package.json
│
├── tooling/
│   ├── db/
│   │   ├── migrate.ts               # runner central de migraciones
│   │   └── generate-types.ts        # kysely-codegen
│   ├── openapi/
│   │   └── generate.ts              # genera contracts/openapi.json
│   └── orval.config.ts              # genera packages/sdk
│
├── docker-compose.yml
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── vitest.config.ts
├── eslint.config.js
└── package.json
```

Nota: `platform` y `infra` son equivalentes conceptuales. Se estandariza `platform` para esta version.

---

## 7) Reglas de dependencia

```txt
modules -> platform, contracts, shared
sdk -> contracts
web-ui -> sdk, contracts, shared
apps/api -> modules, platform, contracts
apps/web -> sdk, web-ui, contracts, shared
apps/worker -> modules, platform
platform -> (sin dependencias de dominio)
contracts -> (sin dependencias)
```

Reglas semanticas:

- `domain` no importa framework ni infraestructura.
- `application` coordina casos de uso y puertos.
- `infrastructure` implementa puertos con detalles tecnicos.
- `http` expone rutas/handlers y traduce DTOs HTTP.

---

## 8) Anatomia de un modulo (Opcion A)

Ejemplo: `packages/modules/users/`

- `src/domain/`: entidades, value objects, reglas invariantes.
- `src/application/`: casos de uso, servicios de aplicacion.
- `src/infrastructure/`: implementaciones concretas (repos Kysely, mappers, adaptadores).
- `src/http/`: rutas Fastify + esquemas TypeBox del modulo.
- `migrations/`: cambios de esquema propiedad del modulo.
- `src/index.ts`: exports publicos del modulo (API interna de package).

Beneficio: todo lo de `users` queda junto, incluyendo evolucion de DB.

---

## 9) Base de datos y estrategia DB-first

### 9.1 Enfoque

- DB compartida PostgreSQL.
- Ownership por modulo (regla dura: un modulo no modifica tablas de otro).
- Joins cruzados permitidos cuando el negocio lo requiere, con criterio.

### 9.2 Migraciones por modulo

Ubicacion: `packages/modules/<modulo>/migrations/`.

Formato recomendado:

- `users_001_create_table.ts`
- `users_002_add_status.ts`

Lineamientos:

- append-only,
- `up` y `down`,
- no editar migraciones historicas ejecutadas.

### 9.3 Runner central

`tooling/db/migrate.ts` junta migraciones de modulos y ejecuta `migrateToLatest()`.

Esto permite tener ownership distribuido y ejecucion unificada.

### 9.4 Codegen de tipos

Flujo:

1. aplicar migraciones a DB real,
2. ejecutar `kysely-codegen`,
3. actualizar `packages/platform/db/schema.generated.ts`.

Regla: `schema.generated.ts` no se edita manualmente.

---

## 10) OpenAPI, contracts y SDK

### 10.1 Generacion de OpenAPI (build-time)

No se levanta servidor publico para generar spec.

`tooling/openapi/generate.ts`:

1. crea instancia Fastify,
2. registra swagger + rutas de modulos,
3. ejecuta `app.ready()`,
4. obtiene `app.swagger()`,
5. escribe `packages/contracts/openapi.json`.

### 10.2 Generacion de SDK

`orval` consume `packages/contracts/openapi.json` y genera `packages/sdk/src/api.ts`.

Regla: `sdk` es generado; evitar cambios manuales persistentes.

### 10.3 Flujo end-to-end

```txt
modules/http -> OpenAPI build-time -> contracts/openapi.json -> Orval -> sdk -> web
```

---

## 11) Comunicacion interna y side effects

### 11.1 Llamadas directas + eventos

Patron recomendado:

1. caso de uso realiza transaccion principal,
2. emite evento de dominio/aplicacion,
3. handlers procesan side effects desacoplados.

### 11.2 mqemitter

- bus interno del monolito modular,
- topics por dominio (`users.created`, `billing.invoice.generated`, etc),
- wildcard para observadores cross-cutting cuando aplique.

### 11.3 outbox (futuro)

Si se necesita consistencia fuerte entre escritura y publicacion de eventos, incorporar patron outbox.

---

## 12) Logging y observabilidad

### 12.1 Convenciones

- request id/correlation id obligatorio,
- claves estandarizadas por dominio,
- errores con estructura consistente,
- politica de sampling en produccion.

---

## 13) Jobs y scheduling con pg-boss

- jobs diferidos con `startAfter`,
- recurrencia con `schedule(name, cron)` (teniendo en cuenta reemplazo por nombre),
- retries e idempotencia como requisito.

Regla operativa:

- para multiples ejecuciones diferidas independientes, usar `send` con opciones y deduplicacion cuando corresponda.

---

## 14) Testing con Vitest

Patron base:

- `apps/api/src/app.ts`: construye app y registra plugins/rutas,
- `apps/api/src/server.ts`: hace bootstrap/listen,
- tests HTTP con `app.inject()` (sin levantar servidor real),
- tests unitarios puros en `application/domain` de cada modulo.

Cobertura recomendada:

- unit: reglas de dominio y casos de uso,
- integration: rutas + persistencia,
- contract checks: validacion minima del spec generado.

---

## 15) Linting y estilo

Configuracion acordada en `eslint.config.js`:

```js
import neostandard from 'neostandard';

export default neostandard({
  ts: true,
  semi: true,
});
```

Objetivo: estilo consistente, bajo costo de configuracion y compatibilidad con ESLint 9.

---

## 16) Docker y entorno local

### 16.1 Compose

Servicios minimos:

- `postgres` (DB),
- `api` (Fastify).

`worker` puede agregarse cuando se separen procesamientos de jobs.

### 16.2 Build

Dockerfile multi-stage:

- `dev` con `tsx watch` y volumes,
- `builder` con `tsc`,
- `production` minimo con artefactos compilados.

### 16.3 Migraciones al startup

Al iniciar backend en desarrollo:

1. conecta DB,
2. ejecuta migrator,
3. si hay error, falla rapido,
4. inicia servidor solo si esquema esta consistente.

---

## 17) CI recomendado (base)

Pipeline minimo:

1. instalar dependencias,
2. lint,
3. typecheck,
4. tests,
5. migraciones + codegen de DB (si el pipeline dispone de DB),
6. validar que `schema.generated.ts` y `openapi.json` no queden desincronizados.

---

## 18) Comparacion resumida: Opcion A vs Opcion B

| Criterio | Opcion A (adoptada) | Opcion B (evaluada) |
| --- | --- | --- |
| Eje organizativo | Dominio | Capa tecnica |
| Cohesion por modulo | Alta | Media |
| Enforcement por package | Medio | Alto |
| Velocidad de entrega inicial | Alta | Media |
| Costo de navegacion del codigo | Bajo | Medio/Alto |
| Fit con frontend por dominio | Alto | Medio/Alto |

Decision vigente: **Opcion A**, con reglas de imports para mantener boundaries.

---

## 19) Reglas de gobernanza

1. Un modulo no modifica tablas de otro modulo.
2. `packages/contracts/openapi.json` es el contrato publico oficial.
3. `packages/sdk` se regenera desde contrato; no editar manualmente como fuente primaria.
4. `packages/platform/db/schema.generated.ts` se regenera desde DB real.
5. Cambios de arquitectura deben reflejarse en este documento.
6. `shared` debe ser pequeno; evitar convertirlo en "cajon de sastre".

---

## 20) Referencias

- Fastify logging: https://fastify.io/docs/v5.1.x/Reference/Logging
- Fastify testing: https://github.com/fastify/fastify/blob/main/docs/Guides/Testing.md
- Kysely migrations: https://kysely.dev/docs/migrations
- Scalar Fastify: https://www.npmjs.com/package/@scalar/fastify-api-reference
- mqemitter: https://www.npmjs.com/package/mqemitter
- pg-boss: https://github.com/timgit/pg-boss
- Graphile Worker (alternativa): https://worker.graphile.org/docs
- Vitest: https://vitest.dev/
- neostandard: https://github.com/neostandard/neostandard
- eslint-stylistic: https://eslint.style/
