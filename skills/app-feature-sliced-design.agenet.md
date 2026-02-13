---
name: app feature sliced design 가이드
description: apps/app 기능 추가 시 FSD 구조와 의존 규칙
---

## 1. 목적

`apps/app`(React Native + Expo)에서 기능을 추가할 때, **화면(application)**, **기능(features)**, **도메인 데이터(entities)**, **공용(shared/components)** 책임을 분리하기 위한 가이드입니다.

---

## 2. 현재 앱 구조(요약)

```txt
apps/app/src/
├── application/
│   ├── App.tsx
│   └── screens/
│       ├── Router.tsx
│       ├── auth/
│       ├── pastor/
│       └── debug/
├── entities/
│   ├── pastor/
│   ├── sermon/
│   └── chat/
├── features/
│   └── auth/login/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── chat/
│   └── unistyle/
└── shared/
    ├── api/
    ├── auth/
    └── constants/
```

핵심 원칙:
- 라우팅/화면 조합은 `application`에서만 담당
- 도메인 쿼리/뮤테이션은 `entities`에서만 정의
- 사용자 시나리오 단위 기능은 `features`에서 구성
- 재사용 UI/테마는 `components`, 인프라는 `shared`

---

## 3. 레이어 역할과 의존 방향

### 3.1 application
- 화면 컴포넌트, 네비게이션 타입, 라우터 구성 위치
- `useQuery`, `useMutation`을 실제로 연결하고, `features`의 UI에 props를 주입
- `application`은 `features`, `entities`, `components`, `shared`를 사용할 수 있음

### 3.2 features
- 로그인/회원가입처럼 사용자 흐름 단위
- feature 내부는 `api / lib / model / ui` 세그먼트로 분리
- **도메인 전역 데이터 규칙(목록/상세 캐시 키 등)은 entities를 우선 사용**

### 3.3 entities
- pastor/sermon/chat처럼 도메인 데이터 접근 책임
- query key, query option, mutation option을 한곳에 모음
- 화면/feature는 entities의 공개 API만 import

### 3.4 shared / components
- `shared`: API 클라이언트, auth storage, 상수 등 인프라
- `components`: UI 원자 컴포넌트, 레이아웃, 테마, 공용 채팅 뷰

의존 권장 방향:
- `application -> features -> entities -> shared`
- `application -> entities`
- `components`는 최대한 도메인 비의존

---

## 4. Feature 슬라이스 표준

```txt
features/{feature-name}/
├── api/      # 외부 통신 또는 storage I/O 래퍼
├── lib/      # 스키마, 타입, 헬퍼
├── model/    # react-query mutation/query 옵션, 상태 조합
├── ui/       # 프레젠테이션 컴포넌트
└── index.ts  # 외부 공개 API
```

세그먼트 규칙:
- `api`: `@packages/api` 또는 `shared/*` 래퍼만, 화면 로직 금지
- `lib`: zod/form 타입/상수
- `model`: api 호출을 조합해 mutation/query 옵션 제공
- `ui`: API 직접 호출 금지, 오직 props 기반 동작
- `index.ts`: 외부에서 import 가능한 것만 엄선 export

---

## 5. entities 패턴

현재 `entities/pastor`, `entities/sermon`, `entities/chat`은 아래 패턴을 따릅니다.

```txt
entities/{domain}/
├── model/
│   ├── {domain}.queryKeys.ts   # (선택) query key
│   ├── {domain}.queries.ts     # queryOptions
│   ├── {domain}.mutations.ts   # mutationOptions
│   └── index.ts
└── index.ts
```

권장 규칙:
- query key는 `root/list/detail(...)`처럼 계층적으로 구성
- 화면은 `useQuery(entityQueries.xxx())` 형식으로만 사용
- mutation은 `useMutation(entityMutations.xxx())` 형식으로 사용
- 캐시 무효화는 `queryClient.invalidateQueries({ queryKey: entityQueryKeys.xxx() })`

---

## 6. 화면(application)에서 feature 연결 방식

예: 로그인 화면
1. `features/auth/login`에서 `ui + model` import
2. 화면에서 `useMutation(login...Mutation)` 생성
3. `ui` 컴포넌트에 `onSubmit`, `isPending`, `error` props 주입
4. 성공 시 navigation 처리

즉, **비즈니스 연결은 screen에서**, **입력/표현은 feature ui에서** 처리합니다.

---

## 7. 새 기능 추가 체크리스트

1. 기능 단위 폴더를 `features/{name}`으로 생성
2. `api/lib/model/ui/index.ts` 분리
3. 도메인 캐시/조회가 필요하면 `entities/{domain}` 먼저 확장
4. 화면에서는 feature `index.ts`를 통해서만 import
5. 공용 UI는 `components`로 승격, 앱 인프라는 `shared`로 이동
6. 네비게이션 변경 시 `application/screens/*/navigation-types.ts` 동기화

---

## 8. 하지 말아야 할 것

- feature `ui`에서 API 직접 호출
- screen 파일에서 raw fetch/axios 직접 호출
- 도메인 쿼리/캐시 키를 screen마다 중복 선언
- 공용 UI를 특정 screen 폴더 내부에만 고정

---

## 9. 권장 점검 명령

```bash
yarn workspace @apps/app lint
npx tsc -p apps/app/tsconfig.json --noEmit
```

변경 범위가 크면 Expo 실행으로 라우팅/화면 전환도 확인합니다.
