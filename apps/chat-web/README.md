# @apps/chat-web

Church Pastor 채팅 웹 앱. Next.js 기반으로 설교 관련 AI 채팅을 제공합니다.

## 명령어

**모노레포 루트에서:**

```bash
yarn workspace @apps/chat-web dev    # Next.js 개발 서버
yarn workspace @apps/chat-web build  # Next.js 빌드
yarn workspace @apps/chat-web start  # 프로덕션 서버 실행
yarn workspace @apps/chat-web lint   # ESLint
```

**이 디렉토리에서:** `yarn dev`, `yarn build`, `yarn start`, `yarn lint`

## 기술 스택

- **프레임워크:** Next.js 16
- **UI:** React 19, Tailwind CSS, Radix UI, Lucide
- **DB 접근:** Prisma (`@apps/prisma`), PostgreSQL (필요 시)

## 환경 변수

`.env` 또는 `.env.local`에 백엔드 API URL, DB 등 필요한 변수를 설정하세요.

## 참고

- 루트 [README.md](../../README.md) – 전체 모노레포 설정·Docker·배포
- [Next.js 문서](https://nextjs.org/docs)
