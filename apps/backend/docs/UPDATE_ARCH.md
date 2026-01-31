src/
├─ modules/
│ ├─ auth/ ⭐ 인증/인가 전용 모듈
│ │ ├─ interfaces/
│ │ │ └─ http/
│ │ │ ├─ auth.controller.ts
│ │ │ └─ dto/
│ │ │ ├─ login.request.dto.ts
│ │ │ ├─ login.response.dto.ts
│ │ │ └─ refresh.request.dto.ts
│ │ │
│ │ ├─ application/
│ │ │ └─ auth.service.ts // 로그인/토큰 발급 유스케이스
│ │ │
│ │ ├─ ports/
│ │ │ ├─ user-read.port.ts // user 모듈에서 export
│ │ │ ├─ token-provider.port.ts
│ │ │ └─ password-hasher.port.ts
│ │ │
│ │ ├─ adapters/
│ │ │ ├─ jwt-token.adapter.ts
│ │ │ └─ bcrypt-hasher.adapter.ts
│ │ │
│ │ └─ auth.module.ts
│ │
│ ├─ user/
│ │ ├─ interfaces/
│ │ │ └─ http/
│ │ │ ├─ admin/
│ │ │ │ ├─ admin-user.controller.ts
│ │ │ │ ├─ admin-user.service.ts
│ │ │ │ └─ dto/
│ │ │ │ ├─ admin-create-user.request.dto.ts
│ │ │ │ └─ admin-user.response.dto.ts
│ │ │ │
│ │ │ └─ public/
│ │ │ ├─ user.controller.ts
│ │ │ ├─ user.service.ts
│ │ │ └─ dto/
│ │ │ ├─ create-user.request.dto.ts
│ │ │ └─ user.response.dto.ts
│ │ │
│ │ ├─ domain/
│ │ │ ├─ user.domain.ts
│ │ │ ├─ user.policy.ts
│ │ │ └─ user.exception.ts
│ │ │
│ │ ├─ ports/
│ │ │ └─ user-read.port.ts ⭐ 외부 공개 계약
│ │ │
│ │ ├─ adapters/
│ │ │ └─ user-read.adapter.ts
│ │ │
│ │ ├─ repository/
│ │ │ └─ user.repository.ts
│ │ │
│ │ ├─ entity/
│ │ │ └─ user.entity.ts
│ │ │
│ │ └─ user-core.module.ts
│ │
│ ├─ post/
│ │ ├─ interfaces/
│ │ │ └─ http/
│ │ │ ├─ admin/
│ │ │ │ ├─ admin-post.controller.ts
│ │ │ │ ├─ admin-post.service.ts
│ │ │ │ └─ dto/
│ │ │ │ └─ admin-publish-post.request.dto.ts
│ │ │ │
│ │ │ └─ public/
│ │ │ ├─ post.controller.ts
│ │ │ ├─ post.service.ts
│ │ │ └─ dto/
│ │ │ ├─ create-post.request.dto.ts
│ │ │ └─ post.response.dto.ts
│ │ │
│ │ ├─ domain/
│ │ │ ├─ post.domain.ts
│ │ │ └─ post.exception.ts
│ │ │
│ │ ├─ repository/
│ │ │ └─ post.repository.ts
│ │ │
│ │ ├─ entity/
│ │ │ └─ post.entity.ts
│ │ │
│ │ └─ post-core.module.ts
│ │
│ └─ app.module.ts
│
├─ common/
│ ├─ auth/
│ │ ├─ guard/
│ │ │ ├─ jwt-auth.guard.ts
│ │ │ └─ admin.guard.ts
│ │ │
│ │ ├─ decorator/
│ │ │ └─ current-user.decorator.ts
│ │ │
│ │ └─ strategy/
│ │ └─ jwt.strategy.ts
│ │
│ ├─ exception/
│ │ ├─ domain-exception.filter.ts
│ │ └─ http-exception.mapper.ts
│ │
│ ├─ interceptor/
│ │ └─ logging.interceptor.ts
│ │
│ └─ constants/
│ └─ di-tokens.ts
│
└─ main.ts
