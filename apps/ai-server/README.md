# AI Server (설교 영상 처리)

YouTube 설교 영상을 다운로드하고, Whisper로 전사한 뒤 청킹·임베딩까지 수행하는 Python ML 서비스입니다. Backend와 연동해 설교 데이터를 채우는 파이프라인을 담당합니다.

## 워크플로우

```mermaid
flowchart TD
    A[Preprocessor] -->|메타데이터| B[Downloader]
    B -->|다운로드된 오디오| C[Whisper]
    C -->|전사 텍스트| D[Store]
    D -->|저장된 데이터| E[Embedding]
    E -->|임베딩 벡터| F[Resolver]

    style A fill:#e3f2fd
    style B fill:#e1f5ff
    style C fill:#fff4e1
    style D fill:#e8f5e9
    style E fill:#f3e5f5
    style F fill:#fce4ec
```

1. **Preprocessor** – YouTube 영상 메타데이터 수집 및 JSON 저장  
2. **Downloader** – 영상에서 오디오 다운로드  
3. **Whisper** – 오디오 → 텍스트 전사  
4. **Store** – 전사 결과를 DB에 저장  
5. **Embedding** – 텍스트 청크 임베딩 생성  
6. **Resolver** – 임베딩 기반 검색·분석

## 실행 방법

이 디렉토리에서 Python 가상환경을 만들고 실행합니다:

```bash
cd apps/ai-server
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py             # YouTube URL은 main.py 내 설정
```

모노레포 루트에서는 `apps/ai-server`로 이동한 뒤 위 순서대로 실행하면 됩니다.

## 환경 변수

프로젝트 루트(`apps/ai-server`)에 `.env`를 두고, `src/config/config.py`에서 참조하는 변수를 설정합니다.

### 필수

```bash
GOOGLE_API_KEY=your_youtube_api_key_here
```

### 선택 (기본값 있음)

```bash
WHISPER_MODEL=base   # tiny, base, small, medium, large
TEMP_PATH=./temp
LOG_LEVEL=INFO      # DEBUG, INFO, WARNING, ERROR, CRITICAL
```

### 코드에서 사용

```python
from src.config import settings

api_key = settings.google_api_key
whisper_model = settings.whisper_model
temp_path = settings.temp_path
log_level = settings.log_level
```

## Docker

프로덕션 이미지 빌드 방법은 모노레포 루트 [README.md](../../README.md)의 “Docker 이미지 빌드” 섹션을 참고하세요. (`yarn build:images --target ai-server` 등)
