# Church Pastor Admin - PRD (MVP)

## 1. 개요

### 배경
Church Pastor는 AI 기반 설교 시맨틱 검색 서비스이다. 설교 영상을 수집하고, Whisper로 전사한 뒤, 텍스트 청크 및 벡터 임베딩을 생성하여 의미 기반 검색을 제공한다.

### 목적
Admin 앱은 이 서비스의 **전체 운영을 위한 관리 도구**이다. 설교 콘텐츠 관리, 사용자 관리, 운영 현황 모니터링, 시맨틱 검색 테스트 기능을 제공한다.

### 대상 사용자
| 역할 | 설명 |
|------|------|
| 서비스 운영자 | 서비스 전체를 운영하는 내부 관리자. 모든 기능 접근 가능 |
| 교회 담당자 | 소속 교회의 목사/설교 콘텐츠를 관리하는 담당자 |

### 기술 스택

| 영역 | 기술 | 설명 |
|------|------|------|
| UI 프레임워크 | React + TypeScript | SPA 기반 관리자 화면 |
| 라우팅 | TanStack Router | 타입 세이프 파일 기반 라우팅 |
| 서버 상태 관리 | React Query (TanStack Query) | API 데이터 페칭, 캐싱, 동기화 |
| API 클라이언트 | Hey API (`@hey-api/openapi-ts`) | 백엔드 Swagger 스펙 기반 타입 세이프 SDK 자동 생성 (`src/api/`) |
| UI 컴포넌트 | shadcn/ui | Radix UI + Tailwind CSS 기반 컴포넌트 |
| 백엔드 | NestJS | 기존 `apps/backend` API 활용 |
| 인증 | JWT (Bearer) | `POST /api/v1/auth/login` → accessToken/refreshToken |

### 프로젝트 구조

```
src/
├── features/          # 기능 단위 모듈
│   ├── auth/          #   인증 (login 등)
│   ├── dashboard/     #   대시보드
│   ├── pastors/       #   목사 관리
│   ├── sermons/       #   설교 관리
│   ├── users/         #   사용자 관리
│   └── search/        #   검색 테스트
│       ├── queries.ts #     useQueryOption, useMutationOption 정의
│       ├── types.ts   #     타입 정의
│       └── ...
├── screens/           # 라우터 및 화면 정의
│   ├── (auth)/        #   인증 관련 화면
│   │   └── components/#     화면 전용 컴포넌트
│   ├── pastors/
│   ├── sermons/
│   └── ...
└── shared/            # 공통 모듈 (config, utils 등)
```

---

## 2. 핵심 기능

### 2.1 대시보드

서비스 전체 현황을 한눈에 파악할 수 있는 메인 화면.

**표시 항목:**
- 전체 목사 수
- 전체 설교 수
- 전체 청크 수 / 임베딩 완료 수
- 최근 등록된 설교 목록 (최신 5~10건)
- AI 처리 현황 요약 (전사 완료 / 청크 생성 완료 / 임베딩 완료 비율)

**데이터 소스:**
- `Pastor` count
- `Sermon` count
- `SermonChunk` count, `SermonChunkVector` count
- `Sermon` latest records with relations

---

### 2.2 설교 콘텐츠 관리

#### 2.2.1 목사 관리

목사 정보의 CRUD.

| 기능 | 설명 |
|------|------|
| 목록 | 목사 목록 조회 (이름, 썸네일, 설교 수). 페이지네이션, 검색 |
| 상세 | 목사 정보 + 해당 목사의 설교 목록 |
| 생성 | 이름, 설명, 썸네일 입력 |
| 수정 | 이름, 설명, 썸네일 수정 |
| 삭제 | Soft delete |

**관련 모델:** `Pastor`

#### 2.2.2 설교 관리

설교 데이터의 CRUD 및 AI 처리 상태 확인.

| 기능 | 설명 |
|------|------|
| 목록 | 설교 목록 조회 (제목, 목사명, 미디어 타입, AI 처리 상태). 페이지네이션, 필터(목사별), 검색 |
| 상세 | 설교 정보 + 미디어 + 타임라인 + 청크 목록 + 요약 |
| 생성 | 제목, 설명, 목사 선택, YouTube URL 입력 |
| 수정 | 제목, 설명, 요약 수정 |
| 삭제 | Soft delete (cascade: media, chunk, vector) |

**AI 처리 상태 표시:**
- 미디어 등록 여부 (`SermonMedia` 존재 여부)
- 타임라인 생성 여부 (`SermonTimeline` 존재 여부)
- 청크 생성 여부 (`SermonChunk` 존재 여부 및 수)
- 임베딩 생성 여부 (`SermonChunkVector` 존재 여부 및 수)
- 요약 생성 여부 (`SermonSummary` 존재 여부)

**관련 모델:** `Sermon`, `SermonMedia`, `SermonTimeline`, `SermonChunk`, `SermonChunkVector`, `SermonSummary`

#### 2.2.3 청크/임베딩 상세 조회

설교 상세 화면 내에서 청크 데이터를 확인하는 기능.

| 항목 | 설명 |
|------|------|
| 청크 목록 | `startAt ~ endAt`, 텍스트 미리보기, topic, keywords, importance |
| 청크 상세 | 전체 텍스트, summary, avgLogprob, noSpeechRatio |
| 임베딩 상태 | 청크별 벡터 생성 여부 표시 |
| 타임라인 뷰 | 시간순 전사 텍스트 확인 (confidence 포함) |

---

### 2.3 사용자 관리

서비스 사용자 계정의 관리.

| 기능 | 설명 |
|------|------|
| 목록 | 사용자 목록 (username, nickname, 가입일). 페이지네이션, 검색 |
| 상세 | 사용자 정보 + 소셜 연동 상태 |
| 생성 | username, nickname, password 입력 |
| 수정 | nickname, password 변경 |
| 삭제 | Soft delete |

**관련 모델:** `User`, `Social`

---

### 2.4 시맨틱 검색 테스트

관리자가 직접 시맨틱 검색을 실행하고 결과를 확인할 수 있는 도구.

| 기능 | 설명 |
|------|------|
| 검색 입력 | 자연어 질의 입력 |
| 검색 결과 | 유사도 순 청크 목록 (텍스트, 설교 제목, 목사명, 유사도 점수) |
| 결과 상세 | 해당 청크의 설교 상세로 이동 |
| 검색 옵션 | 목사 필터, 결과 수 제한 (top-k) |

**데이터 소스:** 백엔드 시맨틱 검색 API (pgvector cosine distance)

---

## 3. 화면 구조

```
/                           → 대시보드
/pastors                    → 목사 목록
/pastors/:id                → 목사 상세
/sermons                    → 설교 목록
/sermons/:id                → 설교 상세 (미디어, 타임라인, 청크, 요약 탭)
/users                      → 사용자 목록
/users/:id                  → 사용자 상세
/search                     → 시맨틱 검색 테스트
/settings                   → 설정
/sign-in                    → 로그인
```

---

## 4. API 매핑

Hey API로 자동 생성된 SDK (`src/api/`)를 사용한다. 현재 백엔드에 존재하는 엔드포인트 기준.

### 4.1 인증 (Auth)

| SDK 함수 | 메서드 | 엔드포인트 | 설명 |
|----------|--------|-----------|------|
| `authControllerLogin` | POST | `/api/v1/auth/login` | 로그인 → `JwtResponseDto` (accessToken, refreshToken) |
| `authControllerMe` | GET | `/api/v1/auth/me` | 현재 사용자 정보 → `BaseUserDto` |

### 4.2 사용자 (User)

| SDK 함수 | 메서드 | 엔드포인트 | 설명 |
|----------|--------|-----------|------|
| `userControllerFindAll` | GET | `/api/v1/user` | 사용자 목록 → `BaseUserDto[]` |
| `userControllerFindOne` | GET | `/api/v1/user/{id}` | 사용자 상세 → `BaseUserDto` |
| `userControllerCreate` | POST | `/api/v1/user` | 사용자 생성 (username, nickname, password) |
| `userControllerUpdate` | PATCH | `/api/v1/user/{id}` | 사용자 수정 (nickname) |
| `userControllerRemove` | DELETE | `/api/v1/user/{id}` | 사용자 삭제 |

### 4.3 목사 (Pastor)

| SDK 함수 | 메서드 | 엔드포인트 | 설명 |
|----------|--------|-----------|------|
| `pastorControllerFindOne` | GET | `/api/v1/pastor/{id}` | 목사 상세 → `PastorResponseDto` |

> **참고:** 목사 목록 조회, 생성, 수정, 삭제 API는 현재 미구현. 백엔드 추가 개발 필요.

### 4.4 설교 (Sermon)

| SDK 함수 | 메서드 | 엔드포인트 | 설명 |
|----------|--------|-----------|------|
| `sermonControllerFindOne` | GET | `/api/v1/sermon/{id}` | 설교 상세 → `SermonResponseDto` |
| `sermonControllerListByPastorId` | GET | `/api/v1/sermon/pastor/{pastorId}` | 목사별 설교 목록 → `SermonListResponseDto` (페이지네이션) |
| `sermonControllerGetTimeline` | GET | `/api/v1/sermon/{id}/timeline` | 설교 타임라인 → `SermonTimelineResponseDto` |
| `sermonControllerGetSummary` | GET | `/api/v1/sermon/{id}/summary` | 설교 요약 → `SermonSummaryResponseDto` |
| `sermonControllerAsk` | GET | `/api/v1/sermon/{id}/ask?question=` | 설교 기반 AI 질의 → `AskResultDto` |

> **참고:** 설교 목록 전체 조회, 생성, 수정, 삭제 API는 현재 미구현. 백엔드 추가 개발 필요.

### 4.5 검색/채팅 (Chat)

| SDK 함수 | 메서드 | 엔드포인트 | 설명 |
|----------|--------|-----------|------|
| `chatControllerSearch` | POST | `/api/v1/chat/search` | 시맨틱 검색 → `SearchResultDto` (query, sermonId?, limit?) |
| `chatControllerAsk` | POST | `/api/v1/chat/ask` | 설교 기반 RAG 답변 → `AskResultDto` (sermonId, question, limit?) |
| `chatControllerAskPastor` | POST | `/api/v1/chat/ask-pastor` | 목사 전체 설교 기반 RAG 답변 → `AskResultDto` (pastorId, question, limit?) |
| `chatControllerGetChunks` | GET | `/api/v1/chat/chunks?limit=&offset=` | 청크 목록 조회 |
| `chatControllerGetChunkById` | GET | `/api/v1/chat/chunks/{id}` | 청크 상세 → `ChunkDto` |
| `chatControllerGetSummaries` | GET | `/api/v1/chat/summaries/{sermonId}` | 설교 요약 목록 → `SummaryResultDto` |

### 4.6 백엔드 추가 개발 필요 항목

Admin MVP를 위해 현재 백엔드에 없는 API:

| 기능 | 필요 엔드포인트 | 우선순위 |
|------|----------------|---------|
| 대시보드 통계 | `GET /api/v1/admin/dashboard` | 높음 |
| 목사 목록 | `GET /api/v1/pastor` | 높음 |
| 목사 생성 | `POST /api/v1/pastor` | 중간 |
| 목사 수정 | `PATCH /api/v1/pastor/{id}` | 중간 |
| 목사 삭제 | `DELETE /api/v1/pastor/{id}` | 낮음 |
| 설교 전체 목록 | `GET /api/v1/sermon` | 높음 |
| 설교 생성 | `POST /api/v1/sermon` | 중간 |
| 설교 수정 | `PATCH /api/v1/sermon/{id}` | 중간 |
| 설교 삭제 | `DELETE /api/v1/sermon/{id}` | 낮음 |

---

## 5. MVP 범위 외 (향후 고려)

- 역할 기반 접근 제어 (RBAC): 운영자/교회 담당자 권한 분리
- AI 파이프라인 트리거: Admin에서 직접 YouTube URL 처리 요청
- 설교 일괄 업로드 (CSV/Excel)
- 검색 품질 평가 도구 (relevance feedback)
- 교회(Church) 엔티티 추가 및 멀티테넌시
- 감사 로그 (audit log)
