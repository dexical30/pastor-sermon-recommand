# Admin Template

로그인과 대시보드만 포함한 Auth 중심 관리자 웹앱 템플릿입니다.

## 구조

- `source/`: 실제 템플릿 소스
- `create.mjs`: `source/`를 대상 경로로 복사해 앱을 생성하는 zx 스크립트

## 생성 방법

루트에서 실행:

```bash
yarn zx templates/admin/create.mjs apps/<project>/admin
```

기존 폴더를 덮어쓰려면:

```bash
yarn zx templates/admin/create.mjs apps/<project>/admin --force
```

## 환경 변수

- `VITE_ADMIN_API_URL`: 어드민이 호출할 API 서버 주소

## 의존성 참고

- `@packages/api` 워크스페이스 패키지를 사용합니다.
- 새로운 프로젝트에서 API 패키지 이름이 다르면 `source/package.json`과 `source/src/shared/api/client.ts` import를 함께 수정하세요.
