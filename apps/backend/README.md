# @apps/backend

Church Pastor API 서버. NestJS 기반으로 설교·목사·사용자·채팅 API와 pgvector 의미론 검색, JWT 인증을 제공합니다.

## 명령어

**모노레포 루트에서:**

```bash
yarn workspace @apps/backend dev          # 개발 서버 (watch, 포트 3000)
yarn workspace @apps/backend build        # TypeScript 빌드
yarn workspace @apps/backend lint         # ESLint (--fix)
yarn workspace @apps/backend test         # Jest 단위 테스트
yarn workspace @apps/backend test:watch    # 테스트 watch
yarn workspace @apps/backend test:e2e      # E2E 테스트
```

**이 디렉토리에서 직접 실행 시:** `yarn dev`, `yarn build`, `yarn lint`, `yarn test` 등 동일 스크립트 사용.

### Prisma

```bash
yarn workspace @apps/backend prisma:migrate   # 마이그레이션 실행
yarn workspace @apps/backend prisma:generate # Prisma 클라이언트 생성
```

(스크립트는 루트 또는 backend의 package.json에 정의된 경우 해당 명령으로 실행.)

## API

- **Base URL (개발):** `http://localhost:3000`
- **Prefix:** `/api/v1`
- **Swagger:** [http://localhost:3000/docs](http://localhost:3000/docs) (서버 실행 중)

## 환경 변수

`.env` 예시:

```env
DATABASE_URL=postgresql://churchpastor:churchpastor@localhost:5432/churchpastor
SERVER_PORT=3000
SERVER_JWT_SECRET=<secret>
SERVER_JWT_EXPIRATION=30m
SERVER_OPENAI_API_KEY=<key>
SERVER_GEMINI_API_KEY=<key>
DATABASE_REDIS_HOST=localhost
DATABASE_REDIS_PORT=6379
```

## 아키텍처

Clean Architecture 스타일의 모듈 구조. 상세 디렉토리 구조, 레이어 설명, API/테스트 컨벤션은 **[CLAUDE.md](./CLAUDE.md)**를 참고하세요.

- **모듈:** `auth`, `user`, `sermon`, `pastor`, `chat` 등
- **DB:** Prisma 스키마는 `apps/prisma/prisma/` (모듈별 `models/*.prisma`)
