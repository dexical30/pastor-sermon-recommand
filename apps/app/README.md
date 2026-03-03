# @apps/app

Church Pastor 모바일/웹 클라이언트. Expo(React Native) 기반으로 설교 검색·시청·AI 채팅을 제공합니다.

## 명령어

**모노레포 루트에서:**

```bash
yarn workspace @apps/app start     # Expo 개발 서버 (dev client)
yarn workspace @apps/app android   # Android 실행
yarn workspace @apps/app ios       # iOS 실행
yarn workspace @apps/app web       # 웹 버전 실행
yarn workspace @apps/app lint      # ESLint
yarn workspace @apps/app storybook # Storybook (컴포넌트 개발)
```

**이 디렉토리에서:** `yarn start`, `yarn android`, `yarn ios`, `yarn web`, `yarn lint`, `yarn storybook`

### 기타

- `yarn prebuild` – 네이티브 프로젝트 생성/갱신
- `yarn test:e2e` – Maestro E2E (`e2e/flow.yaml`)
- `yarn ota` – EAS 업데이트 (production 채널)

## 환경

- `@apps/api` 워크스페이스 패키지로 백엔드 API 클라이언트 사용
- API Base URL 등은 앱 설정/환경 변수로 지정

## 기능 추가

기능 목록·추가 방법은 **[AGENTS.md](./AGENTS.md)**를 참고하세요.
