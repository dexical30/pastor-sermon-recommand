# 영상 분석 embedding ai

## 워크플로우

프로젝트의 처리 흐름은 다음과 같습니다:

```mermaid
flowchart TD
    A[Preprocessor] -->|메타데이터| B[Downloader]
    B -->|다운로드된 오디오 파일| C[Whisper]
    C -->|전사된 텍스트| D[Store]
    D -->|저장된 데이터| E[Embedding]
    E -->|임베딩 벡터| F[Resolver]
    
    style A fill:#e3f2fd
    style B fill:#e1f5ff
    style C fill:#fff4e1
    style D fill:#e8f5e9
    style E fill:#f3e5f5
    style F fill:#fce4ec
```

### 처리 단계 설명

1. **Preprocessor**: YouTube 영상의 메타데이터를 가져와 JSON 파일로 저장합니다.
2. **Downloader**: YouTube 영상에서 오디오 파일을 다운로드합니다.
3. **Whisper**: 다운로드된 오디오 파일을 텍스트로 전사합니다.
4. **Store**: 전사된 텍스트를 데이터베이스에 저장합니다.
5. **Embedding**: 저장된 텍스트를 벡터 임베딩으로 변환합니다.
6. **Resolver**: 임베딩 벡터를 활용하여 검색 및 분석을 수행합니다.

## 환경변수 설정

이 프로젝트는 `src/config/config.py`에 정의된 환경변수를 사용합니다. 프로젝트 루트에 `.env` 파일을 생성하고 다음 환경변수를 설정하세요.

### 필수 환경변수

```bash
# Google API 설정
GOOGLE_API_KEY=your_youtube_api_key_here
```

### 선택 환경변수 (기본값 제공)

```bash
# Whisper 모델 설정
WHISPER_MODEL=base  # tiny, base, small, medium, large 중 선택

# 임시 파일 경로 설정
TEMP_PATH=./temp

# 로깅 레벨 설정
LOG_LEVEL=INFO  # DEBUG, INFO, WARNING, ERROR, CRITICAL 중 선택
```

### 환경변수 사용 방법

코드에서 환경변수는 다음과 같이 사용할 수 있습니다:

```python
from src.config import settings

# 필수 환경변수
api_key = settings.google_api_key

# 선택 환경변수 (기본값 사용 가능)
whisper_model = settings.whisper_model
temp_path = settings.temp_path
log_level = settings.log_level
```


