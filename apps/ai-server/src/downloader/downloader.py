from dataclasses import dataclass
from pathlib import Path
from typing import Optional
import yt_dlp
from src.config import settings


@dataclass
class DownloaderOptions:
    download_path: str
    filename: str

@dataclass
class DownloaderResult:
    file_path: str
    file_name: str

class Downloader:

    def __init__(self, options: Optional[dict] = None):
        if options is None:
            options = {}
        
        self.settings = DownloaderOptions(
            download_path=options.get('download_path', settings.temp_path),
            filename=options.get('filename', 'audio.mp3')
        )

    def download(self, url: str, **kwargs) -> DownloaderResult:
        download_path = Path(self.settings.download_path)
        download_path.mkdir(parents=True, exist_ok=True)
        
        output_file = download_path / self.settings.filename
        
        # yt-dlp 옵션 설정: 오디오만 다운로드하고 mp3로 변환
        ydl_opts = {
            'format': 'bestaudio/best',  # 최고 품질 오디오만 선택
            'outtmpl': str(output_file.with_suffix('')),  # 확장자 제거 (postprocessor가 추가)
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }],
            'quiet': False,
            'no_warnings': False,
        }
        
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                ydl.download([url])
            
            # 다운로드된 파일 경로 반환
            if output_file.exists():
                return DownloaderResult(
                    file_path=str(output_file),
                    file_name=output_file.name
                )
            else:
                # postprocessor가 다른 이름으로 저장했을 수 있으므로 확인
                mp3_files = list(download_path.glob("*.mp3"))
                if mp3_files:
                    # 가장 최근 파일 반환
                    latest_file = max(mp3_files, key=lambda p: p.stat().st_mtime)
                    # audio.mp3로 이름 변경
                    latest_file.rename(output_file)
                    return DownloaderResult(
                        file_path=str(output_file),
                        file_name=output_file.name
                    )
                else:
                    raise FileNotFoundError(f"다운로드된 오디오 파일을 찾을 수 없습니다: {download_path}")
                    
        except yt_dlp.utils.DownloadError as e:
            raise Exception(f"다운로드 오류 발생: {e}")
        except Exception as e:
            raise Exception(f"예상치 못한 오류 발생: {e}")