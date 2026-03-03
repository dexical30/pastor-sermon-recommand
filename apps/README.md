# Church Pastor Mono – Apps

Church Pastor(엑시엄) 모노레포의 애플리케이션 패키지 모음입니다.

## 프로젝트 메타 정보

| 항목           | 내용           |
| -------------- | -------------- |
| 프로젝트 닉네임 | Axiom (액시엄) |
| Instagram      | axiom_316      |

**Axiom(엑시엄)** – 공리, 자명한 진리. 제품의 근본 원칙을 담은 버전, 철학적 출발점을 의미합니다.

---

## 앱 목록

| 앱 | 설명 | 기술 스택 |
|----|------|------------|
| [backend](./backend/README.md) | NestJS API 서버. 설교·목사·채팅·인증 API, pgvector 검색, Swagger 문서 | NestJS, Prisma, PostgreSQL, Redis |
| [admin](./admin/README.md) | 관리자 대시보드 (SPA). 목사·설교·사용자 관리 | Vite, React, TanStack Router, Tailwind |
| [app](./app/README.md) | 모바일/웹 클라이언트. 설교 검색·시청·AI 채팅 | Expo, React Native |
| [chat-web](./chat-web/README.md) | Next.js 기반 채팅 웹 앱 | Next.js, React, Tailwind |
| [api](./api/README.md) | OpenAPI 스펙으로 생성한 TypeScript API 클라이언트. 다른 앱에서 공통 사용 | OpenAPI-ts, TypeScript |
| [ai-server](./ai-server/README.md) | 설교 영상 처리 ML 서비스. YouTube 다운로드, Whisper 전사, 청킹·임베딩 | Python, Whisper |

## 개발 환경 준비

모노레포 루트에서:

```bash
yarn install
yarn docker:dev   # PostgreSQL, Redis 등
```

각 앱 실행 방법은 해당 앱의 README를 참고하세요. 루트 [README.md](../README.md)에도 전체 명령어가 정리되어 있습니다.
