# @apps/admin

Church Pastor 관리자 대시보드. Vite + React SPA로 목사·설교·사용자 등을 관리합니다.

## 명령어

**모노레포 루트에서:**

```bash
yarn workspace @apps/admin dev      # 개발 서버 (Vite)
yarn workspace @apps/admin build   # TypeScript 빌드 + Vite 빌드
yarn workspace @apps/admin preview # 빌드 결과물 미리보기
```

**이 디렉토리에서:** `yarn dev`, `yarn build`, `yarn preview`

### Docker

```bash
yarn workspace @apps/admin docker:build
# 또는 모노레포 루트: docker build -f apps/docker/Dockerfile.admin -t churchpastor/admin:prod .
```

## 기술 스택

- **빌드:** Vite, TypeScript
- **UI:** React 19, TanStack Router, Radix UI, Tailwind CSS, Lucide
- **상태/폼:** TanStack Query, React Hook Form, Zod, Zustand
- **API:** `@apps/api` 워크스페이스 클라이언트

## 환경 변수

배포/프로덕션 시 `.env.production`에 API Base URL 등 필요한 값을 설정하세요.
