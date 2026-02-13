---
name: backend 작업 가이드
description: apps/backend 구조와 기술스택 기반 개발 규칙
---

## 1. 서비스 개요

`apps/backend`는 Church Pastor Mono의 메인 API 서버입니다.
인증, 목사/설교/유저 관리, 유튜브 동기화, AI 채팅(검색/요약/질문), 백그라운드 잡 처리를 담당합니다.

---

## 2. 기술 스택

- **Framework**: NestJS 11
- **Language**: TypeScript
- **Runtime**: Node.js
- **ORM**: Prisma 7
- **DB**: PostgreSQL(운영), better-sqlite3 어댑터(개발/테스트 일부 경로)
- **Auth**: Passport (local, jwt), `@nestjs/jwt`
- **Validation/DTO**: class-validator, class-transformer
- **Queue**: BullMQ + Redis (`@nestjs/bullmq`, `ioredis`)
- **Docs**: Swagger (`@nestjs/swagger`)
- **Observability**: Sentry
- **AI/LLM 연동**: openai, anthropic, google-genai, langchain

---

## 3. 디렉터리 구조

```txt
apps/backend/src/
├── main.ts
├── app.module.ts
├── common/                  # 전역 공통 모듈/유틸
│   ├── auth/
│   ├── config/
│   ├── constants/
│   ├── decorators/
│   ├── entity/
│   ├── exception/
│   ├── interceptor/
│   ├── middleware/
│   ├── pagination/
│   └── utils/
├── infra/                   # 인프라 구현체
│   ├── prisma/
│   ├── redis/
│   ├── bullmq/
│   ├── storage/
│   ├── swagger/
│   ├── youtube-api/
│   ├── aws/
│   ├── sentry/
│   └── environment/
└── modules/                 # 도메인/기능 모듈
    ├── auth/
    ├── user/
    ├── pastor/
    ├── sermon/
    ├── chat/
    ├── youtube/
    └── health/
```

---

## 4. 모듈 설계 패턴

각 모듈은 아래 구조를 기본으로 사용합니다.

```txt
modules/{module}/
├── {module}.module.ts
├── index.ts
├── domain/                 # 도메인 예외/정책
├── repository/             # DB 접근
├── interfaces/http/
│   ├── public/             # 일반 API
│   └── admin/              # 관리자 API(필요시)
├── application/            # 유스케이스 서비스(모듈에 따라)
├── adapters/               # 외부 포트 구현체(필요시)
└── ports/                  # 포트 인터페이스(필요시)
```

규칙:
- Controller는 HTTP 입출력/권한 처리만 담당
- Service(Application)는 유스케이스 조합
- Repository는 Prisma 쿼리 캡슐화
- Domain은 도메인 예외/규칙 중심
- 모듈 외부 노출은 `index.ts`에서만

---

## 5. 인증/권한 규칙

- 공개 API라도 인증 필요 시 `JwtAuthGuard` 적용
- 관리자 API는 `AdminGuard` 사용
- 현재 사용자 정보는 `@CurrentUser()` 데코레이터로 주입
- 인증 관련 핵심 구현은 `common/auth` + `modules/auth`에 위치

---

## 6. 인프라 사용 규칙

- DB 접근은 `PrismaService`를 통해 수행
- 비동기 작업/재시도 큐는 BullMQ를 통해 처리
- 외부 스토리지는 `storage.provider`를 통해 추상화 후 사용
- Redis 직접 생성 대신 `infra/redis` 모듈 경유
- Swagger 데코레이터/설정은 `infra/swagger` 유틸을 우선 사용

---

## 7. 새 모듈 추가 절차

1. `src/modules/{new-module}` 폴더 생성
2. `domain`, `repository`, `interfaces/http(public|admin)` 기본 구성
3. `{new-module}.module.ts`에 controller/provider 연결
4. `src/modules/domain.module.ts` imports에 등록
5. `src/modules/index.ts`에 export 추가
6. DB 모델이 있으면 `packages/prisma/prisma/models/*.prisma` 갱신 후 마이그레이션

---

## 8. 개발/검증 명령

```bash
yarn workspace @apps/backend lint
yarn workspace @apps/backend test
yarn workspace @apps/backend test:e2e
```

Prisma 관련:

```bash
yarn workspace @apps/backend prisma:generate
yarn workspace @apps/backend prisma:migrate
```

---

## 9. 작업 시 체크포인트

- DTO는 class-validator + Swagger 데코레이터를 함께 유지
- 예외는 DomainException 계열로 통일
- 모듈 간 직접 의존 대신 ports/adapters 패턴 우선
- public/admin 경계를 HTTP 계층에서 명확히 분리
- 엔드포인트 추가 시 swagger 문서가 자동 반영되도록 데코레이터 누락 금지
