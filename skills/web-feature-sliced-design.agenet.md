---
name: feature sliced design 적용하는방법
description: 기능, 페이지를 추가할때 꼭 참고해야합니다
---

## 1. 디렉터리 구조

```
apps/admin/src/
├── application/         # 앱 조합·라우팅·전역 상태
│   ├── routes/          # TanStack Router 페이지
│   ├── providers/       # ThemeProvider 등
│   └── store/           # zustand 등 전역 상태 (auth-store)
├── components/          # 공통 UI + hooks, lib
│   ├── ui/              # shadcn/ui 컴포넌트
│   ├── hooks/           # use-mobile 등
│   └── lib/             # cn (utils) 등
├── entities/            # 도메인 모델·쿼리·뮤테이션 (공통 패턴)
│   ├── pastor/
│   ├── sermon/
│   ├── sermon-job/
│   ├── user/
│   └── search/
├── features/            # 앱 전용 플로우 (auth만 사용)
│   └── auth/
└── shared/              # 앱 공용 인프라
    ├── api/             # API 클라이언트 설정 (client.ts)
    ├── config/          # env 기반 설정
    ├── auth/            # refresh 등
    ├── pagination/
    └── datetime/
```

- **도메인 데이터/API 연동**: `@/entities/*` 만 사용한다.
- **인증 로직·UI**: `@/features/auth/*` 에서 처리한다.

### 1.1 다음 작업자를 위한 규칙

- **shared/**  
  API 클라이언트·설정 등 앱 공용 인프라는 `@/shared/*` 만 사용한다. 백엔드 호출은 `@packages/api`만 쓴다(8.1 참고).

- **components/**  
  공통 UI와 `hooks/`, `lib/`(utils, cn)는 여기만 둔다. shadcn/ui는 `components/ui`에 추가한다.  
  **Alias**: `@components` 로 `src/components` 를 가리킨다. (`@components/ui/button`, `@components/lib/utils`, `@components/hooks/use-mobile`)

- **application/**  
  라우팅(`routes`), 프로바이더(`providers`), 전역 상태(`store`)는 `@/application/*` 에서만 import한다.  
  Vite: `routesDirectory`는 `src/application/routes` 이다.

- **shadcn**  
  새 컴포넌트 추가 시 `components.json`의 aliases(`@components`, `@components/lib/utils`, `@components/hooks` 등)를 사용한다.

---

## 2. Entity 패턴 (entities/sermon-job 스타일)

각 entity는 **동일한 구조**를 따른다.

### 2.1 파일 레이아웃

```
entities/{domain}/
├── model/
│   ├── {domain}.queryKeys.ts   # 쿼리 키 객체 (default export)
│   ├── {domain}.queries.ts    # queryOptions 반환 (default export)
│   ├── {domain}.mutation.ts   # mutationOptions 반환 (default export)
│   ├── {domain}.types.ts      # (선택) 도메인 타입·API re-export
│   └── index.ts               # model 통합 export
└── index.ts                   # entity 공개 API
```

### 2.2 규칙

| 파일             | 역할                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **queryKeys**    | `root()`, `list()`, `detail(id)` 등 쿼리 키 배열 반환. 무효화 시 `queryKey: entityQueryKeys.root()` 또는 `list()` 사용.                                 |
| **queries**      | `queryOptions()` 반환 객체. 예: `list()`, `listWithCounts()`, `detail(id)`.                                                                             |
| **mutation**     | `mutationOptions()` 반환 객체. 예: `create()`, `retry()`, `updateMe()`. 메서드는 인자 없이 호출하고, `mutationFn` 인자는 `useMutation` 사용처에서 전달. |
| **types**        | DTO·입력 타입 정의 또는 `@packages/api/types.gen` re-export.                                                                                            |
| **model/index**  | `entityQueryKeys`, `entityQueries`, `entityMutations`, 타입들을 named export.                                                                           |
| **entity index** | model에서 공개할 것만 re-export.                                                                                                                        |

### 2.3 사용 예시 (routes/컴포넌트)

```ts
// 쿼리
const { data } = useQuery(pastorQueries.list());
const { data } = useQuery(sermonQueries.list(pastorId));
const { data } = useQuery(userQueries.me());

// 뮤테이션 (옵션은 인자 없이 호출, 실행 시 인자 전달)
const { mutateAsync: createPastor } = useMutation(pastorMutations.create());
await createPastor({ name, description, thumbnail });

const { mutateAsync: retryJob } = useMutation(sermonJobMutations.retry());
await retryJob(job.id);

// 무효화
queryClient.invalidateQueries({ queryKey: userQueryKeys.root() });
queryClient.invalidateQueries({ queryKey: sermonJobQueryKeys.list() });
```

- **import 경로**: `@/entities/pastor`, `@/entities/sermon`, `@/entities/user` 등에서 직접 import.

---

## 3. 도메인별 Entity 요약

| Entity         | queryKeys                               | queries              | mutations                                       | 비고                                    |
| -------------- | --------------------------------------- | -------------------- | ----------------------------------------------- | --------------------------------------- |
| **pastor**     | root, list, listWithCounts              | list, listWithCounts | create                                          | `fetchPastors` export (sermon에서 사용) |
| **sermon**     | list, detail, timeline, summary, chunks | 동일 이름 메서드     | ask, createByYoutubeUrl                         | pastor의 `fetchPastors` 의존            |
| **sermon-job** | root, list                              | list                 | retry                                           | list 옵션 고정 (page/limit)             |
| **user**       | root, list, me, detail                  | me, list, detail     | createAdmin, updateAdmin, removeAdmin, updateMe | auth(me) 포함                           |
| **search**     | 없음                                    | 없음                 | searchSermon                                    | 검색 전용 뮤테이션만                    |

---

## 4. API·타입

- **API 호출**: `@packages/api/sdk.gen` (예: `pastorControllerFindAll`, `adminSermonJobControllerRetry`).
- **공통 타입**: `@packages/api/types.gen` (예: `PastorResponseDto`, `SermonJobListResponseDto`).
- entity 내부에서는 필요 시 `sdk.gen` + `types.gen` 사용하고, entity `types`에서 re-export 또는 도메인 전용 타입 정의.

---

## 5. Routes

- **TanStack Router** 사용. 라우트 파일은 `routes/` 아래에 있으며, 각 페이지는 해당 entity를 import해서 쿼리/뮤테이션만 사용한다.
- 예: `/sermon-jobs` → `sermonJobQueries`, `sermonJobMutations` / `/users` → `userQueries`, `userMutations` / `/profile` → `userQueries.me()`, `userMutations.updateMe()`.

---

## 6. 새 도메인 추가 시

1. `entities/{domain}/model/` 에 `{domain}.queryKeys.ts`, `{domain}.queries.ts`, `{domain}.mutation.ts` (필요 시 `{domain}.types.ts`) 추가.
2. `model/index.ts`에서 queryKeys, queries, mutations(, types) named export.
3. `entities/{domain}/index.ts`에서 model 공개 API만 re-export.
4. routes/컴포넌트에서는 `@/entities/{domain}` 에서만 import하고, `entityQueries.*()`, `entityMutations.*()`, `entityQueryKeys.*()` 패턴으로 사용.

---

## 7. 체크 명령

```bash
yarn workspace @apps/admin exec tsc --noEmit   # 타입 체크
```

admin 앱 작업 시 위 entity 패턴과 `@/entities/*` 사용을 기준으로 하면 됩니다.

---

## 8. Feature 슬라이스 (FSD) – features 구조

**Feature**는 사용자 시나리오 단위(예: 로그인)로, **슬라이스** 안에 **api / lib / model / ui** 세그먼트를 둡니다.  
도메인 데이터는 entities, 앱 전용 플로우·UI는 features에서만 사용합니다.

### 8.1 Feature 디렉터리 레이아웃

```
features/{feature-name}/          # 예: auth/login
├── api/                          # 외부 API·HTTP 호출만
│   └── *.ts
├── lib/                          # 해당 feature 전용 유틸·스키마·상수
│   └── *.ts
├── model/                        # 상태·뮤테이션·쿼리 옵션 (비즈니스 로직)
│   └── *.ts
├── ui/                           # 프레젠테이션 컴포넌트 (props로 동작 제어)
│   └── *.tsx
└── index.ts                      # feature 공개 API (외부는 여기서만 import)
```

| 세그먼트  | 역할                                                                                                                  | 의존                      |
| --------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| **api**   | API 호출 함수만 (예: `loginIdPW`). **반드시 `@packages/api`(sdk.gen 등)를 통해서만 호출.** store/전역 설정 사용 가능. | shared, **@packages/api** |
| **lib**   | 해당 feature 전용 zod 스키마, 타입, 헬퍼.                                                                             | shared                    |
| **model** | mutationOptions / queryOptions, 비즈니스 로직. api·lib 참조 가능.                                                     | api, lib, shared          |
| **ui**    | 순수 UI. `onSubmit`, `error`, `isPending` 등 props로 동작. **직접 api/model 호출 금지.**                              | shared UI, lib 타입만     |
| **index** | 외부에 노출할 ui, model, 타입만 re-export.                                                                            |

- **페이지/라우트**는 `@/features/auth/login` 처럼 **feature index**에서만 import하고, model(뮤테이션 등)과 ui를 연결합니다.
- **API 호출**: 백엔드 통신은 **`@packages/api`만 사용**한다. `sdk.gen`(생성된 API 클라이언트), `types.gen`(타입)을 쓰고, feature의 api 세그먼트에서 이 패키지를 import해 래퍼 함수를 두는 형태로 작성한다. 직접 `fetch`/`axios` 호출은 하지 않는다.

### 8.2 예: auth/login (로그인 feature)

실제 구조:

```
features/auth/login/
├── api/
│   └── login-idpw.ts             # authControllerLogin 호출, 토큰 저장
├── lib/
│   └── login-form-schema.ts      # zod 스키마, LoginIdPwFormValues 타입
├── model/
│   └── login-idpw.mutation.ts    # loginIDPWMutationOptions (loginIdPW 사용)
├── ui/
│   ├── IDPWLoginForm.tsx         # 아이디/비밀번호 폼 (react-hook-form + zod)
│   └── SocialLogin.tsx           # 소셜 로그인 영역 (준비 중 / Google·GitHub 버튼)
└── index.ts                      # IDPWLoginForm, SocialLogin, mutation, 타입 export
```

- **ui 규칙**
  - **IDPWLoginForm**: `onSubmit(values)`, `error`, `isPending` 만 props로 받고, 내부에서는 `react-hook-form` + `lib/login-form-schema`(zod)로만 폼 처리. API/뮤테이션은 페이지에서 주입.
  - **SocialLogin**: `onGoogleLogin`, `onGitHubLogin`(선택). 없으면 "소셜 로그인 (준비 중)"만 표시.
- **폼**: feature 내부에서는 **react-hook-form** + **zod** 사용. `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage`(shared UI) 조합.

### 8.3 페이지에서 feature 사용 (sign-in 예)

```tsx
// routes/sign-in.tsx
import {
  IDPWLoginForm,
  SocialLogin,
  loginIDPWMutationOptions,
} from "@/features/auth/login";

// 페이지에서 mutation 사용, UI에 onSubmit/error/isPending 연결
const { mutate, error, isPending } = useMutation(loginIDPWMutationOptions);

<IDPWLoginForm
  onSubmit={(values) => mutate(values, { onSuccess: () => navigate({ to: "/" }) })}
  error={error ?? null}
  isPending={isPending}
/>
<SocialLogin />
```

- feature의 **model**(뮤테이션)과 **ui**(폼·소셜)를 **페이지에서만** 이어줍니다. ui는 다른 feature나 entity를 import하지 않습니다.

### 8.4 새 feature 추가 시 (FSD)

1. `features/{name}/` 아래에 **api / lib / model / ui** 중 필요한 것만 생성.
2. **ui**는 props로만 동작하게 하고, api·model 직접 호출은 하지 않는다.
3. **model**에서 api·lib를 사용해 mutation/query 옵션 정의.
4. **index.ts**에서 외부에 쓸 ui, model, 타입만 export.
5. 페이지/라우트는 `@/features/{name}` 에서만 import해 model과 ui를 연결.
