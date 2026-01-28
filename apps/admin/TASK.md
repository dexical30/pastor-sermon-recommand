# Church Pastor Admin - Publishing Tasks

## Tech Stack

| Category | Tool | Notes |
|----------|------|-------|
| Framework | React 19 + TypeScript | Vite 기반 SPA |
| Routing | TanStack Router | 파일 기반 타입 세이프 라우팅 |
| Server State | TanStack Query (React Query) | API 데이터 페칭, 캐싱 |
| API Client | Hey API (`@hey-api/openapi-ts`) | `src/api/` 자동 생성 SDK |
| UI Components | shadcn/ui | Radix UI + Tailwind CSS v4 |
| Styling | Tailwind CSS v4 | shadcn/ui 기본 스타일링 |
| Icons | Lucide React | shadcn 기본 아이콘 |
| Form | React Hook Form + Zod | 폼 검증 |
| Theme | next-themes (or custom) | 다크/라이트 모드 |

---

## Phase 0: Project Setup

### T-0.1 React + Vite + TypeScript 초기 설정
- [ ] Vite + React + TypeScript 프로젝트 설정 (`vite.config.ts`, `tsconfig.json`)
- [ ] `index.html`, `src/main.tsx` 엔트리 포인트
- [ ] 필요 dependencies 설치: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`

### T-0.2 Tailwind CSS v4 + shadcn/ui 설정
- [ ] Tailwind CSS v4 설치 및 설정
- [ ] shadcn/ui 초기화 (`components.json`)
- [ ] 기본 UI 컴포넌트 설치: `button`, `input`, `card`, `table`, `dialog`, `dropdown-menu`, `sheet`, `tabs`, `badge`, `separator`, `avatar`, `tooltip`, `sonner`, `form`, `label`, `select`, `textarea`, `scroll-area`, `skeleton`
- [ ] 글로벌 CSS (`src/styles/globals.css`) - CSS 변수, 다크/라이트 테마 색상

### T-0.3 TanStack Router 설정
- [ ] `@tanstack/react-router`, `@tanstack/react-router-devtools` 설치
- [ ] 파일 기반 라우팅 설정 (`tsr.config.ts` 또는 Vite 플러그인)
- [ ] `src/routes/__root.tsx` 루트 레이아웃
- [ ] 라우트 트리 생성 (`routeTree.gen.ts`)

### T-0.4 TanStack Query 설정
- [ ] `@tanstack/react-query`, `@tanstack/react-query-devtools` 설치
- [ ] QueryClient Provider 설정 (`src/main.tsx`)

### T-0.5 다크/라이트 모드 설정
- [ ] 테마 Provider 구현 (localStorage 기반)
- [ ] CSS 변수 기반 다크/라이트 색상 정의
- [ ] 테마 토글 컴포넌트

### T-0.6 인증 상태 관리
- [ ] Auth store 구현 (zustand 또는 context)
- [ ] JWT 토큰 저장/관리 (localStorage)
- [ ] API client에 Bearer 토큰 자동 주입
- [ ] Protected route 구현 (미인증 시 `/sign-in` 리다이렉트)

---

## Phase 1: Layout & Navigation

### T-1.1 Authenticated Layout (사이드바 + 헤더)
- [ ] 사이드바 레이아웃 (`shadcn/ui Sidebar`)
  - 로고
  - 네비게이션 메뉴: 대시보드, 목사님, 설교, 사용자, 채팅 테스트
  - 하단: 설정
- [ ] 상단 헤더
  - 사이드바 토글 버튼
  - 다크/라이트 모드 토글
  - 유저 프로필 아바타 (클릭 시 프로필 페이지 이동)
- [ ] 반응형: 모바일에서 사이드바 Sheet로 동작

### T-1.2 Auth Layout (로그인 전용)
- [ ] 로그인 페이지용 심플 레이아웃 (사이드바 없음, 중앙 정렬)

---

## Phase 2: Pages (퍼블리싱)

### T-2.1 로그인 페이지 (`/sign-in`)
- [ ] 로그인 폼: username, password 입력
- [ ] 로그인 버튼
- [ ] 에러 메시지 표시 (잘못된 자격증명)
- [ ] 로그인 성공 시 대시보드로 리다이렉트
- **API:** `authControllerLogin`

### T-2.2 대시보드 (`/`)
- [ ] 통계 카드: 전체 목사 수, 설교 수, 청크 수 (현재 API 미구현 → 목업 또는 placeholder)
- [ ] 최근 등록 설교 목록 (테이블)
- [ ] AI 처리 현황 요약 (placeholder)
- **API:** 대시보드 전용 API 미구현 상태. 가용한 API로 최소한 표시 가능한 것만 구현하거나 placeholder UI

### T-2.3 목사님 목록 (`/pastors`)
- [ ] 테이블: 이름, 썸네일, 설명
- [ ] 페이지네이션
- [ ] 검색 (이름 기준)
- [ ] 행 클릭 시 목사 상세로 이동 (또는 설교 목록 필터)
- **API:** 목사 목록 API 미구현 → 목업 데이터 or 백엔드 추가 후 연동

### T-2.4 사용자 목록 (`/users`)
- [ ] 테이블: username, nickname, 가입일
- [ ] 페이지네이션
- [ ] 검색
- [ ] 사용자 생성 Dialog (username, nickname, password)
- [ ] 사용자 삭제 기능
- **API:** `userControllerFindAll`, `userControllerCreate`, `userControllerRemove`

### T-2.5 설교 목록 (`/sermons`)
- [ ] 테이블: 제목, 목사명, YouTube URL, AI 처리 상태 Badge
- [ ] 페이지네이션
- [ ] 필터: 목사별
- [ ] 검색: 제목 기준
- [ ] 행 클릭 시 설교 상세로 이동
- **API:** 설교 전체 목록 API 미구현 → 목사별 목록(`sermonControllerListByPastorId`)으로 우회 가능하거나 목업

### T-2.6 설교 상세 (`/sermons/:id`)
- [ ] 설교 기본 정보 (제목, 설명, YouTube URL, 목사명)
- [ ] **탭 구성:**
  - **타임라인 탭:** 타임라인 테이블 (startAt, endAt, text) - 인라인 편집 가능 (DB 수정하듯)
  - **청크 탭:** 청크 목록 (startAt~endAt, text 미리보기, topic, keywords, importance)
  - **요약 탭:** 설교 요약 목록
  - **채팅 탭:** 해당 설교 기반 AI 질의 (질문 입력 → 답변 + 출처 표시)
- **API:** `sermonControllerFindOne`, `sermonControllerGetTimeline`, `chatControllerGetChunks`, `sermonControllerGetSummary`, `sermonControllerAsk`

### T-2.7 채팅 테스트 페이지 (`/search`)
- [ ] 자연어 검색 입력창
- [ ] 검색 옵션: 결과 수 제한 (top-k), 목사 필터 (선택)
- [ ] 검색 결과 목록: 텍스트, 설교 제목, 목사명, 유사도 점수
- [ ] 결과 클릭 시 설교 상세로 이동
- [ ] (선택) RAG 기반 답변 모드 토글
- **API:** `chatControllerSearch`, `chatControllerAskPastor`

### T-2.8 설정 페이지 (`/settings`)
- [ ] 빈 페이지 (추후 기능 추가 예정)
- [ ] "설정" 타이틀 + placeholder 텍스트

### T-2.9 유저 프로필 페이지 (`/profile`)
- [ ] 현재 로그인 사용자 정보 표시 (username, nickname)
- [ ] 이름(nickname) 변경 폼
- [ ] 비밀번호 변경 폼 (현재 비밀번호, 새 비밀번호, 확인)
- [ ] 로그아웃 버튼
- **API:** `authControllerMe`, `userControllerUpdate`

---

## Phase 3: 기능 연동

### T-3.1 API Client 인증 연동
- [ ] Hey API client에 accessToken 자동 주입 (interceptor)
- [ ] 401 응답 시 토큰 리프레시 또는 로그아웃 처리

### T-3.2 각 페이지 React Query 연동
- [ ] features/ 폴더에 각 도메인별 query/mutation options 정의
- [ ] 목업 데이터 → 실제 API 연동 전환

### T-3.3 타임라인 인라인 편집 기능
- [ ] 타임라인 테이블 셀 클릭 시 편집 모드
- [ ] 수정 후 저장 (API 연동 - 백엔드 API 필요)
- [ ] 낙관적 업데이트 (Optimistic Update)

---

## 작업 순서 (권장)

```
T-0.1 → T-0.2 → T-0.3 → T-0.4 → T-0.5 → T-0.6
  ↓
T-1.1 → T-1.2
  ↓
T-2.1 (로그인)
  ↓
T-2.2 (대시보드) → T-2.4 (사용자) → T-2.3 (목사님) → T-2.5 (설교목록)
  ↓
T-2.6 (설교상세) → T-2.7 (채팅테스트)
  ↓
T-2.9 (프로필) → T-2.8 (설정)
  ↓
T-3.1 → T-3.2 → T-3.3
```

---

## Notes

- **백엔드 미구현 API**: 목사 목록, 설교 전체 목록, 대시보드 통계, 타임라인 수정 API는 백엔드 추가 개발 필요. 퍼블리싱 단계에서는 목업 데이터 사용.
- **퍼블리싱 우선**: 모든 페이지를 UI 먼저 구현하고, Phase 3에서 API 연동.
- **shadcn/ui 컴포넌트**: 필요한 컴포넌트는 작업 중 추가 설치 (`npx shadcn@latest add [component]`).
