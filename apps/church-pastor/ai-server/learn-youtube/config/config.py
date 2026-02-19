"""
환경변수 설정 모듈

Pydantic Settings를 사용하여 타입 안전하고 검증된 환경변수 관리를 제공합니다.
.env 파일에서 환경변수를 자동으로 로드합니다.
"""
from pathlib import Path
from typing import Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import load_dotenv


def _find_project_root() -> Path:
    """프로젝트 루트 디렉토리를 찾습니다.
    
    현재 파일 위치에서 상위로 올라가며 .git 디렉토리나 
    프로젝트 루트를 나타내는 파일을 찾습니다.
    
    Returns:
        Path: 프로젝트 루트 경로
    """
    current = Path(__file__).resolve()
    # src/config/config.py에서 시작하여 프로젝트 루트 찾기
    for parent in current.parents:
        # .git 디렉토리나 main.py가 있는 디렉토리를 프로젝트 루트로 간주
        if (parent / '.git').exists() or (parent / 'main.py').exists():
            return parent
    # 찾지 못하면 현재 파일의 2단계 상위 디렉토리 (src/config -> src -> root)
    return current.parent.parent


# 프로젝트 루트의 .env 파일을 로드
_project_root = _find_project_root()
_env_path = _project_root / ".env"
if _env_path.exists():
    load_dotenv(_env_path)
else:
    # .env 파일이 없어도 환경변수에서 읽을 수 있도록 함
    load_dotenv()  # 현재 디렉토리에서 .env 파일 찾기 시도



class Settings(BaseSettings):
    """애플리케이션 설정 클래스
    
    환경변수에서 값을 자동으로 로드하며, 타입 검증과 기본값을 제공합니다.
    """
    
    # Google API 설정
    google_api_key: Optional[str] = Field(
        default=None,
        description="YouTube Data API 키",
        validation_alias="GOOGLE_API_KEY"
    )
    
    # Whisper 설정
    whisper_model: Optional[str] = Field(
        default="base",
        description="Whisper 모델 이름 (tiny, base, small, medium, large)",
        validation_alias="WHISPER_MODEL"
    )

    whisper_language: Optional[str] = Field(
        default="ko",
        description="Whisper 언어",
        validation_alias="WHISPER_LANGUAGE"
    )
    
    # 다운로드 설정
    temp_path: Optional[str] = Field(
        default="./temp",
        description="임시 파일 저장 경로 (실행 위치의 temp 폴더)",
        validation_alias="TEMP_PATH"
    )
    
    # 로깅 설정
    log_level: Optional[str] = Field(
        default="INFO",
        description="로깅 레벨 (DEBUG, INFO, WARNING, ERROR, CRITICAL)",
        validation_alias="LOG_LEVEL"
    )
    
    model_config = SettingsConfigDict(
        env_file=str(_find_project_root() / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",  # 정의되지 않은 환경변수는 무시
        env_ignore_empty=True,  # 빈 환경변수 무시
    )



# 싱글톤 패턴으로 설정 인스턴스 생성
_settings: Optional[Settings] = None


def get_settings() -> Settings:
    """설정 인스턴스를 반환합니다 (싱글톤 패턴)
    
    Returns:
        Settings: 애플리케이션 설정 인스턴스
    """
    global _settings
    if _settings is None:
        # 디버깅: .env 파일 경로 확인
        env_path = _find_project_root() / ".env"
        if not env_path.exists():
            import warnings
            warnings.warn(f".env 파일을 찾을 수 없습니다: {env_path}")
        _settings = Settings()
    return _settings


# 편의를 위한 전역 설정 인스턴스
settings = get_settings()

