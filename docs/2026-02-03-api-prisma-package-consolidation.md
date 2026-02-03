# API·Prisma 패키지 분리 및 클라이언트 통합 계획

작성일: 2026-02-03

## 개요

모노레포에서 **단일 소스 오브 트루스**를 확보하고 중복 코드젠/스키마 관리를 줄이기 위해, 다음 두 가지 통합 작업을 진행한다.

1. **packages/api**: Backend Swagger 코드젠을 한 곳에서 수행하고, app/admin이 공통 패키지 사용
2. **packages/prisma**: Backend Prisma 스키마를 패키지로 분리하고, (선택) ai-server에서 스키마 기반 클라이언트/타입 사용 검토

---

## 1. packages/api 통합 (app · admin이 @packages/api 사용)

### 현재 상태

- **packages/api**: Backend OpenAPI 스펙으로 `@hey-api/openapi-ts` 코드젠 → `packages/api/generated/` 에 생성됨. 실제로는 **어느 앱에서도 import 되지 않음**.
- **apps/admin**: `@packages/api` 의존성은 있으나, Vite alias `@api` → `./src/api/generated` 로 **로컬 생성물**만 사용. 자체 `scripts/apigen.ts` 로 동일 스펙을 다시 생성.
- **apps/app**: `@packages/api` 미사용. 자체 `scripts/apigen.ts` 로 `src/api/` 에 생성.

→ 동일 스펙으로 **세 곳에서 코드젠**이 돌아가는 중복 구조.

### 목표

- 코드젠은 **packages/api 한 곳**에서만 실행.
- **apps/app**, **apps/admin** 은 `@packages/api` 를 의존성으로 두고, 해당 패키지의 생성 결과만 사용.

### 작업 항목

| 단계 | 작업                                            | 비고                                                                                                                                       |
| ---- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1.1  | packages/api 코드젠 입력 URL을 환경 변수로 분리 | 예: `OPENAPI_SPEC_URL` (로컬: `http://localhost:3000/api/v1/docs-json`, CI/배포: 배포 URL)                                                 |
| 1.2  | packages/api export 구조 확인                   | app/admin에서 기존에 쓰던 `@api/index`, `@api/sdk.gen`, `@api/client.gen` 등과 매핑 가능한지 확인                                          |
| 1.3  | **apps/admin** 전환                             | `scripts/apigen.ts` 제거, `src/api/generated/` 제거, Vite alias `@api` → `@packages/api` (또는 패키지 내부 경로) 로 변경, import 경로 정리 |
| 1.4  | **apps/app** 전환                               | `@packages/api` 의존성 추가, `scripts/apigen.ts` 제거, `src/api/` 생성물 제거, API 호출부를 `@packages/api` 기준으로 통일                  |
| 1.5  | 루트/CI에서 apigen 실행                         | `yarn apigen` 이 `packages/api` 만 생성하도록 유지, 필요 시 turbo 의존성 정리                                                              |

### 주의사항

- app(React Native)과 admin(Vite)은 baseUrl·환경별 설정만 다르게 두면 됨. 생성된 타입·SDK는 동일하게 사용 가능.
- 코드젠 시 **로컬 backend** 기준으로 할지, **배포된 API** 기준으로 할지 정책 정리 (문서화 권장).

---

## 2. packages/prisma 분리 (backend/prisma → packages/prisma)

### 현재 상태

- **apps/backend**: `prisma/` (schema.prisma + models/\*.prisma) 보유, `prisma generate` → `@prisma/client` 사용.
- **apps/ai-server**: Prisma 미사용. **psycopg2** 로 동일 PostgreSQL에 직접 접속, 테이블/컬럼명을 문자열로 하드코딩하여 사용 (`sermon_timeline`, `sermon_chunk`, `sermon_chunk_vector` 등).

→ 스키마는 backend 한 곳에만 정의되어 있고, ai-server는 그 정의와 **수동 동기화** 상태.

### 목표

- Prisma 스키마와 마이그레이션을 **packages/prisma** 로 이전하여 단일 소스로 관리.
- **apps/backend** 는 해당 패키지의 스키마/클라이언트를 참조.

### 작업 항목

| 단계 | 작업                        | 비고                                                                                                                   |
| ---- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 2.1  | packages/prisma 패키지 생성 | package.json, prisma/schema.prisma, prisma/models/ 등 backend/prisma 내용 이전                                         |
| 2.2  | 스키마 경로 정리            | generator client output 등이 packages/prisma 기준으로 동작하도록 설정                                                  |
| 2.3  | apps/backend 수정           | prisma 경로를 packages/prisma 로 변경, `prisma generate` / `prisma migrate` 스크립트가 패키지 스키마를 참조하도록 수정 |
| 2.4  | 마이그레이션 실행 주체 결정 | backend 배포 시점에만 실행할지, packages/prisma 스크립트로 실행할지 정책 및 문서 정리                                  |
| 2.5  | turbo/workspace 의존성      | backend가 packages/prisma에 의존하도록 설정, 필요 시 prisma:generate 터보 파이프라인 반영                              |

### 주의사항

- 마이그레이션은 **한 곳에서만** 실행 (권장: backend 배포 플로우 또는 packages/prisma 전용 스크립트).

---

## 3. ai-server에서 Prisma(코드젠) 사용 검토 (선택)

### 목표

- 스키마 변경 시 ai-server의 SQL/타입이 자동으로 맞춰지도록, **같은 스키마에서 Python 클라이언트 생성** 가능 여부 검토.

### 작업 항목

| 단계 | 작업                                               | 비고                                                                                                                                                 |
| ---- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1  | prisma-client-py 호환성 확인                       | pgvector, `Unsupported("vector(1536)")` 지원 여부 확인                                                                                               |
| 3.2  | (호환 시) packages/prisma 에 Python generator 추가 | 한 스키마에서 JS + Python 클라이언트 동시 생성 가능한지 검증                                                                                         |
| 3.3  | (호환 시) ai-server에서 생성 클라이언트 사용       | openai*store.py, scripts/insert*\*.py 등에서 raw SQL을 생성 클라이언트로 점진적 교체. vector 연산은 미지원 시 해당 부분만 psycopg2 유지 (하이브리드) |
| 3.4  | (미호환 시) 현행 유지                              | 스키마는 packages/prisma로만 이전하고, ai-server는 계속 psycopg2 + 수동 스키마 동기화. 문서에 “스키마 변경 시 ai-server SQL 검토” 항목 명시          |

### 주의사항

- **pgvector** 지원이 제한적이면, 일반 CRUD만 Prisma Python 클라이언트로 하고, 임베딩 삽입/검색은 raw SQL 유지하는 하이브리드가 현실적.

---

## 4. 진행 순서 제안

1. **Phase 1 – packages/api 통합**
   - app/admin 중복 코드젠 제거, @packages/api 단일 사용.
   - 영향 범위가 명확하고, backend 코드 변경 없이 클라이언트만 정리 가능.

2. **Phase 2 – packages/prisma 분리**
   - backend의 prisma를 packages/prisma로 이전하고 backend만 이 패키지를 참조.
   - DB 마이그레이션·배포 플로우만 한 번 점검하면 됨.

3. **Phase 3 – ai-server Prisma 검토 (선택)**
   - prisma-client-py 및 pgvector 지원 확인 후, 도입 여부와 범위(전면 vs 하이브리드) 결정.

---

## 5. 완료 기준

- [ ] app, admin 모두 `@packages/api` 만 사용하고, 각 앱 내 apigen 스크립트 및 로컬 generated 폴더 제거됨.
- [ ] Prisma 스키마와 마이그레이션이 packages/prisma 에만 존재하고, backend는 해당 패키지를 참조하여 빌드/마이그레이션 실행.
- [ ] (선택) ai-server Prisma/Python 도입 여부가 문서로 정리되고, 도입 시 작업 범위가 정의됨.
