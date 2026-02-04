# Backend (NestJS API)

## Service Description

Backend is the main API server for Church Pastor Mono. It provides REST APIs for authentication, sermon content, pastors, users, and AI-powered chat (semantic search, summarization). It stores sermon data in PostgreSQL with pgvector for vector search and uses JWT with Passport for auth. It is the central service consumed by the admin web app and the mobile app.

## Folder Architecture

```
src/
├── main.ts                 # Bootstrap, global pipes/guards
├── app.module.ts           # Root module
├── common/                 # Shared cross-cutting concerns
│   ├── auth/               # JWT strategy, guards, current-user decorator
│   ├── config/             # Configuration, env schema
│   ├── constants/          # DI tokens, shared constants
│   ├── decorators/         # Primitives (id, date), types
│   ├── entity/             # Base CUD entity
│   ├── exception/          # Domain exception filter
│   ├── interceptor/        # Logging interceptor
│   ├── middleware/         # Logger middleware
│   ├── pagination/         # Cursor/offset pagination DTOs
│   └── utils/              # Validation helpers
├── infra/                  # Infrastructure adapters
│   ├── prisma/             # Prisma module and service
│   ├── redis/              # Redis client and module
│   ├── storage/            # Storage interface, local/S3 implementations
│   └── swagger/            # Swagger setup and auth decorators
└── modules/                # Feature modules (hexagonal-style)
    ├── auth/               # Login, register, JWT; adapters (bcrypt, jwt), ports
    ├── chat/               # Chat API: search, ask, summary
    ├── pastor/             # Pastor CRUD and public API
    ├── sermon/             # Sermon CRUD, public API, admin HTTP layer
    └── user/               # User CRUD, public + admin HTTP, repository
```

Each feature module typically has: `domain/` (exceptions, types), `repository/` or `application/`, `interfaces/http/` with `public/` and optionally `admin/`, `adapters/` and `ports/` where applicable.

```
packages/prisma/prisma/
├── schema.prisma           # Aggregates models
├── models/                 # Modular schema files
│   ├── auth.prisma
│   ├── pastor.prisma
│   ├── sermon.prisma
│   └── user.prisma
└── migrations/
```

## Adding a New Module

When adding a new feature module under `src/modules/`, create and wire the following.

### 1. Module folder structure

Create `src/modules/<module-name>/` with:

| Path | Required | Description |
|------|----------|-------------|
| `<module>.module.ts` | ✅ | Nest module: `imports`, `controllers`, `providers`, `exports`. Register public (and optionally admin) controllers and services. |
| `index.ts` | ✅ | Barrel: `export *` from `*.module`, `repository`, `domain`, `interfaces/http`. |
| `domain/index.ts` | ✅ | Re-export domain types. |
| `domain/<module>.exception.ts` | ✅ | Domain exceptions (extend `DomainException` from `@/common/exception`). |
| `repository/index.ts` | ✅ | Re-export repository. |
| `repository/<module>.repository.ts` | ✅ (if DB) | Prisma-based repository; inject `PrismaService`. |
| `interfaces/http/index.ts` | ✅ | Re-export `./public` (and `./admin` if present). |
| `interfaces/http/public/<module>.controller.ts` | ✅ | Public REST controller; use `@ApiAuth()`, `@ApiTags()`, DTOs. |
| `interfaces/http/public/<module>.service.ts` | ✅ | Public use-case service; inject repository. |
| `interfaces/http/public/dto/index.ts` | ✅ | Re-export request/response DTOs (class-validator + Swagger). |
| `interfaces/http/admin/` | Optional | Admin-only controller, service, and Dto under `admin/`. Use `AdminGuard` on admin controller. |
| `entity/` | Optional | Domain entity (e.g. `user.entity.ts`) when needed. |
| `adapters/` | Optional | Adapters implementing **ports** required by other modules (e.g. `UserReadAdapter` for auth). |
| `ports/` | Optional | Port interfaces (e.g. `UserReadPort`) when this module is consumed by others. |

### 2. Register in DomainModule

In `src/modules/domain.module.ts`, add the new module to `imports`:

```ts
import { XxxModule } from "./xxx/xxx.module";

@Module({
  imports: [..., XxxModule],
})
export class DomainModule {}
```

### 3. Export from modules index

In `src/modules/index.ts`, add:

```ts
export { XxxModule } from "./xxx/xxx.module";
```

### 4. Prisma (when the module has new DB entities)

- Add or extend `packages/prisma/prisma/models/<entity>.prisma` with the new model (schema lives under `packages/prisma/prisma/models/`; root `packages/prisma/prisma/schema.prisma` only has generator/datasource).
- Run `yarn backend prisma:migrate` and optionally `yarn backend prisma:generate`.

### 5. Dependencies between modules

- If the new module needs **Auth** (e.g. current user): add `AuthModule` to `imports` and use `@CurrentUser()` and guards.
- If the new module **implements a port** from another module (e.g. auth’s `USER_READ_PORT`): add that module to `imports`, and in `providers` register `{ provide: PORT_TOKEN, useClass: YourAdapter }`.
- If the new module **uses another module’s repository or service**: add that module to `imports` and inject the exported provider.

### 6. API prefix and Swagger

- Controllers are mounted under the global prefix (e.g. `/api/v1`); set the path in the controller with `@Controller('xxx')`.
- Use `@ApiTags('Xxx')`, `@ApiAuth()` (or admin decorator), and response DTOs on controller methods so Swagger stays in sync.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: NestJS 11
- **Language**: TypeScript
- **ORM**: Prisma 7 (PostgreSQL, pgvector for embeddings)
- **Auth**: Passport (local, JWT), bcrypt, @nestjs/jwt
- **Validation**: class-validator, class-transformer
- **API docs**: Swagger (@nestjs/swagger)
- **Caching**: ioredis (Redis)
- **AI/LLM**: OpenAI SDK, LangChain, Anthropic SDK, Google GenAI (chat/summary/embeddings)
- **Config**: @nestjs/config, Zod (env schema)
- **Testing**: Jest, Supertest (e2e)
