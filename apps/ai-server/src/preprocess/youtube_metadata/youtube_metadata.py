import json
import re
from pathlib import Path
from typing import Dict, Any
from dataclasses import dataclass
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from src.config import settings


@dataclass
class YoutubeMetadataOptions:
    api_key: str
    metadata_path: str


class YoutubeMetadata:

    def __init__(self, options: dict):
        temp_path = Path(options.get('metadata_path', settings.temp_path))
        temp_path.mkdir(parents=True, exist_ok=True)
        
        self.options = YoutubeMetadataOptions(
            api_key=options.get('api_key', settings.google_api_key),
            metadata_path=str(temp_path / "youtube_metadata.json")
        )

    def _extract_video_id(self, url: str) -> str:
        """YouTube URL에서 video ID를 추출합니다.
        
        Args:
            url: YouTube 영상 URL
            
        Returns:
            str: Video ID
            
        Raises:
            ValueError: 유효하지 않은 YouTube URL인 경우
        """
        # 다양한 YouTube URL 형식 지원
        patterns = [
            r'(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})',
            r'youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        
        raise ValueError(f"유효하지 않은 YouTube URL입니다: {url}")

    def _fetch_metadata_from_api(self, video_id: str) -> Dict[str, Any]:
        """YouTube Data API v3를 사용하여 영상 메타데이터를 가져옵니다.
        
        Args:
            video_id: YouTube 영상 ID
            
        Returns:
            dict: 영상 메타데이터
            
        Raises:
            HttpError: API 호출 실패 시
            Exception: 기타 오류 발생 시
        """
        youtube = build('youtube', 'v3', developerKey=self.options.api_key)
        
        try:
            request = youtube.videos().list(
                part='snippet,statistics,contentDetails,status',
                id=video_id
            )
            response = request.execute()
            
            if not response.get('items'):
                raise ValueError(f"비디오를 찾을 수 없습니다: {video_id}")
            
            item = response['items'][0]
            snippet = item.get('snippet', {})
            statistics = item.get('statistics', {})
            content_details = item.get('contentDetails', {})
            status = item.get('status', {})
            
            metadata = {
                'video_id': item['id'],
                'title': snippet.get('title', ''),
                'description': snippet.get('description', ''),
                'channel_title': snippet.get('channelTitle', ''),
                'channel_id': snippet.get('channelId', ''),
                'published_at': snippet.get('publishedAt', ''),
                'duration': content_details.get('duration', ''),
                'view_count': int(statistics.get('viewCount', 0)),
                'like_count': int(statistics.get('likeCount', 0)),
                'comment_count': int(statistics.get('commentCount', 0)),
                'tags': snippet.get('tags', []),
                'category_id': snippet.get('categoryId', ''),
                'default_language': snippet.get('defaultLanguage', ''),
                'default_audio_language': snippet.get('defaultAudioLanguage', ''),
                'thumbnail_url': snippet.get('thumbnails', {}).get('default', {}).get('url', ''),
                'privacy_status': status.get('privacyStatus', ''),
                'upload_status': status.get('uploadStatus', ''),
            }
            
            return metadata
            
        except HttpError as e:
            raise Exception(f"YouTube API 오류 발생: {e}")
        except Exception as e:
            raise Exception(f"메타데이터 가져오기 실패: {e}")

    def get_metadata(self, url: str) -> Dict[str, Any]:
        """YouTube 영상 URL에서 메타데이터를 가져와 JSON 파일로 저장합니다.
        
        Args:
            url: YouTube 영상 URL
            
        Returns:
            dict: 영상 메타데이터
            
        Raises:
            ValueError: 유효하지 않은 URL인 경우
            Exception: API 호출 실패 또는 파일 저장 실패 시
        """
        # URL에서 video ID 추출
        video_id = self._extract_video_id(url)
        
        # API에서 메타데이터 가져오기
        metadata = self._fetch_metadata_from_api(video_id)
        
        # JSON 파일로 저장
        metadata_path = Path(self.options.metadata_path)
        metadata_path.parent.mkdir(parents=True, exist_ok=True)
    
        with open(metadata_path, 'w', encoding='utf-8') as f:
            json.dump(metadata, f, ensure_ascii=False, indent=2)
        
        return metadata