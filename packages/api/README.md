# @packages/api

OpenAPI로부터 생성된 API 클라이언트 패키지입니다.

## 사용법

### 1. 다른 워크스페이스 패키지에 추가

다른 apps의 `package.json`에 dependency로 추가하세요:

```json
{
  "dependencies": {
    "@packages/api": "workspace:*"
  }
}
```

### 2. 코드에서 사용

```typescript
// 기본 export 사용
import { 
  authControllerLogin,
  sermonControllerListByPastorId,
  type SermonResponseDto 
} from '@packages/api';

// 클라이언트 생성
import { createClient } from '@packages/api/client';

const client = createClient({
  baseUrl: 'https://churchpastor-dev-api.zenithmaker.com',
});
```

## API 생성

```bash
yarn workspace @packages/api apigen
```

이 명령어는 OpenAPI 스펙을 가져와서 `generated/` 폴더에 TypeScript 클라이언트를 생성합니다.
