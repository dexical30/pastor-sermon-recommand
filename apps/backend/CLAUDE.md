# Backend CLAUDE.md

Church Pastor Backend - NestJS API Server

## Quick Commands

```bash
yarn dev                # 개발 서버 실행 (port 3000)
yarn build              # TypeScript 컴파일
yarn lint               # ESLint
yarn test               # Jest 테스트
yarn test:watch         # 테스트 watch 모드
yarn prisma:migrate     # DB 마이그레이션
yarn prisma:generate    # Prisma 클라이언트 생성
```

## Architecture Overview

### 디렉토리 구조 (Clean Architecture)

```
src/
├── modules/                    # Feature 모듈
│   ├── auth/                   # 인증/인가 모듈
│   │   ├── interfaces/
│   │   │   └── http/
│   │   │       ├── public/     # 공개 API (login, register)
│   │   │       │   ├── auth.controller.ts
│   │   │       │   ├── auth.service.ts
│   │   │       │   └── dto/
│   │   │       └── admin/      # 관리자 API (필요시)
│   │   ├── domain/             # 도메인 로직
│   │   │   ├── auth.domain.ts
│   │   │   ├── auth.policy.ts
│   │   │   └── auth.exception.ts
│   │   ├── ports/              # 외부 의존성 인터페이스
│   │   │   ├── user-read.port.ts
│   │   │   ├── token-provider.port.ts
│   │   │   └── password-hasher.port.ts
│   │   ├── adapters/           # 포트 구현체
│   │   │   ├── jwt-token.adapter.ts
│   │   │   └── bcrypt-hasher.adapter.ts
│   │   └── auth.module.ts
│   │
│   ├── user/                   # 사용자 모듈
│   │   ├── interfaces/
│   │   │   └── http/
│   │   │       ├── public/     # 일반 사용자 API
│   │   │       │   ├── user.controller.ts
│   │   │       │   ├── user.service.ts
│   │   │       │   └── dto/
│   │   │       └── admin/      # 관리자 전용 API
│   │   │           ├── admin-user.controller.ts
│   │   │           ├── admin-user.service.ts
│   │   │           └── dto/
│   │   ├── domain/
│   │   │   ├── user.domain.ts
│   │   │   ├── user.policy.ts
│   │   │   └── user.exception.ts
│   │   ├── ports/
│   │   │   └── user-read.port.ts
│   │   ├── adapters/
│   │   │   └── user-read.adapter.ts
│   │   ├── repository/
│   │   │   └── user.repository.ts
│   │   ├── entity/
│   │   │   └── user.entity.ts
│   │   └── user.module.ts
│   │
│   ├── sermon/                 # 설교 모듈
│   ├── pastor/                 # 목사 모듈
│   ├── chat/                   # AI 채팅/검색 모듈
│   └── app.module.ts
│
├── common/                     # 공통 인프라
│   ├── auth/
│   │   ├── guard/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── admin.guard.ts
│   │   ├── decorator/
│   │   │   └── current-user.decorator.ts
│   │   └── strategy/
│   │       └── jwt.strategy.ts
│   ├── exception/
│   │   ├── domain-exception.filter.ts
│   │   └── http-exception.mapper.ts
│   ├── interceptor/
│   │   └── logging.interceptor.ts
│   └── constants/
│       └── di-tokens.ts
│
├── shared/                     # 공유 유틸리티
│   ├── config/                 # 환경설정
│   ├── prisma/                 # DB 클라이언트
│   ├── redis/                  # Redis 클라이언트
│   ├── storage/                # 파일 스토리지
│   ├── pagination/             # 페이지네이션 DTO
│   └── decorators/             # 커스텀 데코레이터
│
└── main.ts
```

### 레이어 설명

| 레이어 | 역할 | 의존성 방향 |
|--------|------|-------------|
| **interfaces/http** | HTTP 요청/응답 처리, DTO 변환 | → application |
| **application** | 유스케이스, 비즈니스 로직 오케스트레이션 | → domain, ports |
| **domain** | 핵심 비즈니스 규칙, 엔티티, 정책 | 없음 (순수) |
| **ports** | 외부 의존성 인터페이스 정의 | 없음 |
| **adapters** | 포트 구현체 (DB, 외부 API 등) | → ports |
| **repository** | 데이터 접근 계층 | → entity |
| **entity** | DB 엔티티 정의 | 없음 |

### 모듈 간 의존성 규칙

```
✅ 허용:
- auth → user (user-read.port를 통해)
- sermon → chat (ChatService export)

❌ 금지:
- 순환 의존성
- 하위 레이어가 상위 레이어 의존
- domain이 infrastructure 의존
```

## Database

### Prisma 스키마 위치
```
packages/prisma/prisma/
├── schema.prisma          # 메인 스키마 (generator, datasource)
└── models/
    ├── user.prisma        # User, LocalAuth, Social
    ├── auth.prisma        # 인증 관련
    ├── sermon.prisma      # Sermon, SermonMedia, SermonTimeline, SermonChunk
    └── pastor.prisma      # Pastor
```

### 주요 모델

- **User**: 사용자 (role: USER/ADMIN)
- **LocalAuth**: 로컬 인증 정보 (username, password)
- **Pastor**: 목사 정보
- **Sermon**: 설교 (title, description, pastorId)
- **SermonChunk**: 텍스트 청크 (summary, topic, keywords)
- **SermonChunkVector**: pgvector 임베딩 (1536차원)

## API Conventions

### 엔드포인트 네이밍
```
GET    /api/v1/{resource}          # 목록 조회
GET    /api/v1/{resource}/:id      # 단건 조회
POST   /api/v1/{resource}          # 생성
PATCH  /api/v1/{resource}/:id      # 수정
DELETE /api/v1/{resource}/:id      # 삭제

# Admin 전용
GET    /api/v1/admin/{resource}
POST   /api/v1/admin/{resource}
```

### DTO 네이밍 규칙
```
{Action}{Resource}.request.dto.ts   # 요청 DTO
{Resource}.response.dto.ts          # 응답 DTO

예시:
- create-user.request.dto.ts
- user.response.dto.ts
- admin-create-user.request.dto.ts
```

### 인증

- `@Public()` 데코레이터: 인증 불필요 엔드포인트
- `JwtAuthGuard`: 전역 가드 (AppModule에서 설정)
- `@CurrentUser()`: 현재 로그인 사용자 추출

```typescript
@Public()
@Post('login')
async login(@Body() dto: LoginRequestDto) { ... }

@Get('me')
async getMe(@CurrentUser() user: JwtUserDto) { ... }
```

## Code Conventions

### 파일 네이밍
```
kebab-case.ts              # 모든 파일
{name}.controller.ts       # 컨트롤러
{name}.service.ts          # 서비스
{name}.repository.ts       # 리포지토리
{name}.entity.ts           # 엔티티
{name}.domain.ts           # 도메인 객체
{name}.port.ts             # 포트 인터페이스
{name}.adapter.ts          # 어댑터 구현체
{name}.exception.ts        # 커스텀 예외
{name}.policy.ts           # 비즈니스 정책
{name}.guard.ts            # 가드
{name}.decorator.ts        # 데코레이터
```

### DI 토큰 (ports/adapters)
```typescript
// common/constants/di-tokens.ts
export const DI_TOKENS = {
  TOKEN_PROVIDER: 'TOKEN_PROVIDER',
  PASSWORD_HASHER: 'PASSWORD_HASHER',
  USER_READ_PORT: 'USER_READ_PORT',
} as const;

// 사용
@Inject(DI_TOKENS.TOKEN_PROVIDER)
private readonly tokenProvider: TokenProviderPort
```

### 예외 처리
```typescript
// domain/{module}.exception.ts
export class UserNotFoundException extends DomainException {
  constructor(userId: string) {
    super(`User not found: ${userId}`, 'USER_NOT_FOUND');
  }
}

// 사용
throw new UserNotFoundException(id);
```

## Testing

```bash
yarn test                    # 단위 테스트
yarn test:watch              # watch 모드
yarn test:cov                # 커버리지
yarn test:e2e                # E2E 테스트
```

### 테스트 파일 위치
```
src/modules/user/
├── user.service.ts
├── user.service.spec.ts     # 같은 디렉토리에 위치
└── __tests__/               # 또는 __tests__ 폴더
    └── user.service.spec.ts
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname

# Server
SERVER_PORT=3000
SERVER_JWT_SECRET=your-secret-key
SERVER_JWT_EXPIRATION=30m

# External APIs
SERVER_OPENAI_API_KEY=sk-...
SERVER_GEMINI_API_KEY=...

# Redis
DATABASE_REDIS_HOST=localhost
DATABASE_REDIS_PORT=6379
```

## Swagger

- 개발 환경: `http://localhost:3000/docs`
- `@ApiTags()`, `@ApiOperation()`, `@ApiResponse()` 사용
- DTO에 `@ApiProperty()` 필수
