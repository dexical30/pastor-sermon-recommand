# Church Pastor Mono

AI 기반 설교 콘텐츠 관리 및 검색을 위한 풀스택 애플리케이션입니다.

## 프로젝트 개요

Church Pastor Mono는 AI 기반 의미론적 검색을 사용하여 설교 콘텐츠를 관리하고 검색하는 애플리케이션입니다. Yarn Workspaces 모노레포로 구성되어 있습니다.

## 아키텍처

```
apps/
├── backend/     # NestJS API 서버 (TypeScript)
├── app/         # React Native 모바일 앱 (Expo)
└── ai-server/   # Python ML 서비스 (설교 처리)
packages/
├── typescript-config/  # 공유 TypeScript 설정
└── eslint-config/      # 공유 ESLint 규칙
```

### 데이터 흐름

1. **ai-server**: YouTube 비디오 다운로드, Whisper로 전사, 텍스트 청킹, 임베딩 생성
2. **backend**: PostgreSQL + pgvector에 설교 데이터 저장, 의미론적 검색 API 제공
3. **app**: 설교 콘텐츠 검색 및 조회를 위한 모바일 클라이언트

### 주요 기술

- **데이터베이스**: PostgreSQL 16 with pgvector extension (1536차원 벡터)
- **ORM**: Prisma with 모듈형 스키마 (`packages/prisma/prisma/models/*.prisma`)
- **임베딩**: OpenAI `text-embedding-3-small` (backend 검색용), Sentence Transformers (ai-server용)
- **인증**: JWT with Passport (local + JWT strategies)

## 시작하기

### 개발 환경 설정

```bash
# 의존성 설치
yarn install

# PostgreSQL + Redis 컨테이너 시작
yarn docker:dev
```

### Backend (NestJS)

```bash
yarn backend dev                # Watch 모드로 실행 (포트 3000)
yarn backend build              # TypeScript 컴파일
yarn backend lint               # ESLint 실행 (자동 수정)
yarn backend test               # Jest 테스트 실행
yarn backend test:watch         # Watch 모드로 테스트 실행
yarn backend test:e2e           # E2E 테스트 실행
yarn backend prisma:migrate     # 데이터베이스 마이그레이션 실행
yarn backend prisma:generate    # Prisma 클라이언트 생성
yarn backend prisma:seed        # 데이터베이스 시드
```

### Mobile App (Expo)

```bash
yarn app start                  # Expo 개발 클라이언트 시작
yarn app android                # Android에서 실행
yarn app ios                    # iOS에서 실행
yarn app web                    # 웹 버전 실행
yarn app lint                   # ESLint 검사
yarn app storybook              # Storybook 실행 (컴포넌트 개발용)
```

### AI Server (Python)

```bash
cd apps/ai-server
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python main.py                  # YouTube 설교 처리 (main.py에서 URL 수정)
```

## 데이터베이스 관리

### 덤프 및 복원 스크립트

프로젝트 루트의 `scripts/` 디렉토리에 데이터베이스 관리 스크립트가 있습니다.

#### 데이터베이스 덤프 생성

```bash
# 데이터베이스를 SQL 덤프 파일로 내보내기
./scripts/db_dump.sh
```

- 덤프 파일은 `scripts/dump/` 디렉토리에 저장됩니다
- 파일명 형식: `churchpastor_YYYYMMDD_HHMMSS.sql.gz`
- Docker 컨테이너 내부의 `pg_dump`를 사용하여 버전 호환성 문제를 해결합니다

#### 데이터베이스 복원

```bash
# 가장 최신 덤프 파일로 복원
./scripts/db_store.sh

# 특정 덤프 파일로 복원
./scripts/db_store.sh churchpastor_20260124_181148.sql.gz
```

- 복원 전 확인 메시지가 표시됩니다
- 압축된 덤프 파일(.gz)은 자동으로 압축 해제됩니다
- Docker 컨테이너 내부의 `psql`을 사용하여 복원합니다

**주의**: 복원 작업은 기존 데이터베이스를 덮어씁니다. 중요한 데이터는 미리 백업하세요.

## 데이터베이스 스키마

`packages/prisma/prisma/models/`의 주요 모델:

- **Sermon**: Pastor와 연결된 주요 설교 엔티티
- **SermonMedia**: YouTube 비디오 메타데이터
- **SermonTimeline**: Whisper로 생성된 타임스탬프가 있는 음성 세그먼트
- **SermonChunk**: 메타데이터(요약, 주제, 키워드, 중요도)가 있는 텍스트 청크
- **SermonChunkVector**: 의미론적 검색을 위한 pgvector 임베딩

벡터 검색은 1536차원 임베딩에서 코사인 거리(`<=>` 연산자)를 사용합니다.

## 환경 변수

### Backend (.env)

```
DATABASE_URL=postgresql://churchpastor:churchpastor@localhost:5432/churchpastor
SERVER_PORT=3000
SERVER_JWT_SECRET=<secret>
SERVER_OPENAI_API_KEY=<key>
SERVER_GEMINI_API_KEY=<key>
DATABASE_REDIS_HOST=localhost
DATABASE_REDIS_PORT=6379
```

### AI Server (.env)

```
GOOGLE_API_KEY=<youtube-api-key>
WHISPER_MODEL=base  # base, small, medium, large
```

## API

Backend API 접두사: `/api/v1`
Swagger 문서: `/api/v1/docs` (실행 중일 때)
