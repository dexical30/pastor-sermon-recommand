# @apps/api

OpenAPI 스펙으로부터 생성된 TypeScript API 클라이언트 패키지입니다. backend의 Swagger 스펙을 기반으로 생성하며, app·admin 등 다른 앱에서 공통으로 사용합니다.

## 사용법

### 1. 의존성 추가

다른 워크스페이스 패키지의 `package.json`에 추가:

```json
{
  "dependencies": {
    "@apps/api": "workspace:*"
  }
}
```

### 2. 코드에서 사용

```typescript
// 함수/타입 import
import {
  authControllerLogin,
  sermonControllerListByPastorId,
  type SermonResponseDto,
} from "@apps/api";

// HTTP 클라이언트 생성
import { createClient } from "@apps/api/client";

const client = createClient({
  baseUrl: "https://churchpastor-dev-api.zenithmaker.com",
});
```

## API 클라이언트 생성

Backend Swagger 스펙을 반영해 클라이언트를 다시 생성할 때:

**모노레포 루트에서:**

```bash
yarn update:api
```

또는 스펙 수동 갱신 후:

```bash
yarn workspace @apps/api apigen
```

`apigen`은 OpenAPI 스펙을 읽어 `generated/` 디렉토리에 TypeScript 클라이언트를 생성합니다. Backend의 `generate-swagger` 스크립트 및 `apps/api/update-swagger.sh`와 함께 사용됩니다.
