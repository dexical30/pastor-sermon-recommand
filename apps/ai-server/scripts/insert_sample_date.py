#!/usr/bin/env python3
"""
Whisper 결과 JSON 파일을 분석하여 sermon, sermon_media, sermon_timeline 테이블에 데이터를 저장하는 스크립트
"""

import os
import json
import re
import psycopg2
from psycopg2.extras import RealDictCursor
from pathlib import Path
from typing import Optional, Tuple
from datetime import datetime


class SermonDataInserter:
    """Whisper 결과를 데이터베이스에 삽입하는 클래스"""

    def __init__(
        self,
        host: str = "localhost",
        port: int = 5432,
        database: str = "churchpastor",
        user: str = "churchpastor",
        password: str = "churchpastor",
    ):
        """데이터베이스 연결 초기화"""
        self.conn = psycopg2.connect(
            host=host,
            port=port,
            database=database,
            user=user,
            password=password,
        )
        self.cursor = self.conn.cursor(cursor_factory=RealDictCursor)
        self.pastor_id = 1  # 항상 1로 고정

    def parse_filename(self, filename: str) -> Tuple[Optional[str], Optional[str]]:
        """
        파일명에서 날짜와 제목을 파싱합니다.
        형식: "날짜 | 제목 | 목사명 | 교회명.json"
        
        Returns:
            (date_str, title) 튜플
        """
        # .json 확장자 제거
        base_name = filename.replace(".json", "").replace(".info.json", "")
        
        # "｜" (전각 파이프) 또는 "|" (반각 파이프) 구분자로 분리
        # 먼저 전각 파이프로 시도, 없으면 반각 파이프로 시도
        if "｜" in base_name:
            parts = [part.strip() for part in base_name.split("｜")]
        elif "|" in base_name:
            parts = [part.strip() for part in base_name.split("|")]
        else:
            print(f"⚠️  파일명에 구분자가 없습니다: {filename}")
            return None, None
        
        if len(parts) < 2:
            print(f"⚠️  파일명 형식이 올바르지 않습니다: {filename}")
            return None, None
        
        date_str = parts[0]  # 첫 번째 부분이 날짜
        title = parts[1]     # 두 번째 부분이 제목
        
        return date_str, title

    def read_info_json(self, info_json_path: Path) -> Optional[str]:
        """
        info.json 파일에서 YouTube ID를 읽습니다.
        
        Returns:
            YouTube watch ID 또는 None
        """
        try:
            with open(info_json_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                return data.get("id")
        except Exception as e:
            print(f"⚠️  info.json 읽기 실패 ({info_json_path}): {e}")
            return None

    def read_whisper_json(self, json_path: Path) -> Optional[dict]:
        """
        Whisper 결과 JSON 파일을 읽습니다.
        
        Returns:
            JSON 데이터 또는 None
        """
        try:
            with open(json_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"⚠️  JSON 파일 읽기 실패 ({json_path}): {e}")
            return None

    def insert_sermon(self, title: str, description: str = "") -> Optional[int]:
        """
        sermon 테이블에 데이터를 삽입합니다.
        
        Returns:
            생성된 sermon ID 또는 None
        """
        try:
            self.cursor.execute(
                """
                INSERT INTO sermon (title, description, "pastorId", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, NOW(), NOW())
                RETURNING id
                """,
                (title, description, self.pastor_id),
            )
            result = self.cursor.fetchone()
            sermon_id = result["id"] if result else None
            self.conn.commit()
            return sermon_id
        except Exception as e:
            self.conn.rollback()
            print(f"❌ sermon 삽입 실패: {e}")
            return None

    def insert_sermon_media(self, sermon_id: int, youtube_id: str) -> bool:
        """
        sermon_media 테이블에 데이터를 삽입합니다.
        
        Returns:
            성공 여부
        """
        try:
            media_url = f"https://www.youtube.com/watch?v={youtube_id}"
            self.cursor.execute(
                """
                INSERT INTO sermon_media ("sermonId", "mediaType", "mediaUrl", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, NOW(), NOW())
                """,
                (sermon_id, "YOUTUBE", media_url),
            )
            self.conn.commit()
            return True
        except Exception as e:
            self.conn.rollback()
            print(f"❌ sermon_media 삽입 실패: {e}")
            return False

    def insert_sermon_timelines(self, sermon_id: int, segments: list) -> int:
        """
        sermon_timeline 테이블에 segments 데이터를 삽입합니다.
        
        Returns:
            삽입된 타임라인 개수
        """
        inserted_count = 0
        
        try:
            for segment in segments:
                start = segment.get("start", 0)
                end = segment.get("end", 0)
                text = segment.get("text", "")
                no_speech_prob = segment.get("no_speech_prob", 0.5)
                
                # confidence 계산: 1 - no_speech_prob
                confidence = 1.0 - no_speech_prob
                
                # 초를 밀리초로 변환
                start_at_ms = int(start * 1000)
                end_at_ms = int(end * 1000)
                
                self.cursor.execute(
                    """
                    INSERT INTO sermon_timeline ("sermonId", "startAt", "endAt", text, confidence, "createdAt")
                    VALUES (%s, %s, %s, %s, %s, NOW())
                    """,
                    (sermon_id, start_at_ms, end_at_ms, text, confidence),
                )
                inserted_count += 1
            
            self.conn.commit()
            return inserted_count
        except Exception as e:
            self.conn.rollback()
            print(f"❌ sermon_timeline 삽입 실패: {e}")
            return inserted_count

    def process_file(self, json_path: Path) -> bool:
        """
        단일 JSON 파일을 처리합니다.
        
        Returns:
            성공 여부
        """
        print(f"\n📄 처리 중: {json_path.name}")
        
        # 파일명에서 날짜와 제목 파싱
        date_str, title = self.parse_filename(json_path.name)
        if not date_str or not title:
            print(f"❌ 파일명 파싱 실패: {json_path.name}")
            return False
        
        # info.json 파일 경로 찾기
        info_json_path = json_path.parent / json_path.name.replace(".json", ".info.json")
        youtube_id = None
        
        if info_json_path.exists():
            youtube_id = self.read_info_json(info_json_path)
            if youtube_id:
                print(f"  ✓ YouTube ID: {youtube_id}")
            else:
                print(f"  ⚠️  YouTube ID를 찾을 수 없습니다")
        else:
            print(f"  ⚠️  info.json 파일이 없습니다: {info_json_path}")
        
        # Whisper JSON 파일 읽기
        whisper_data = self.read_whisper_json(json_path)
        if not whisper_data:
            print(f"❌ JSON 파일 읽기 실패")
            return False
        
        # segments 배열만 사용 (최상위 레벨의 text 필드는 사용하지 않음)
        segments = whisper_data.get("segments", [])
        if not segments:
            print(f"⚠️  segments 데이터가 없습니다")
            return False
        
        print(f"  ✓ Segments: {len(segments)}개")
        
        # sermon 삽입
        description = f"{date_str} 설교"
        sermon_id = self.insert_sermon(title, description)
        if not sermon_id:
            print(f"❌ sermon 삽입 실패")
            return False
        
        print(f"  ✓ Sermon ID: {sermon_id}")
        
        # sermon_media 삽입 (YouTube ID가 있는 경우)
        if youtube_id:
            if self.insert_sermon_media(sermon_id, youtube_id):
                print(f"  ✓ Sermon Media 삽입 완료")
            else:
                print(f"  ⚠️  Sermon Media 삽입 실패")
        
        # sermon_timeline 삽입
        timeline_count = self.insert_sermon_timelines(sermon_id, segments)
        if timeline_count > 0:
            print(f"  ✓ Sermon Timeline: {timeline_count}개 삽입 완료")
        else:
            print(f"  ⚠️  Sermon Timeline 삽입 실패")
            return False
        
        print(f"✅ 처리 완료: {title}")
        return True

    def process_directory(self, directory_path: Path) -> None:
        """
        디렉토리 내의 모든 JSON 파일을 처리합니다.
        """
        json_files = list(directory_path.glob("*.json"))
        # .info.json 파일 제외
        json_files = [f for f in json_files if not f.name.endswith(".info.json")]
        
        if not json_files:
            print(f"⚠️  처리할 JSON 파일이 없습니다: {directory_path}")
            return
        
        print(f"📁 총 {len(json_files)}개의 JSON 파일을 처리합니다.\n")
        
        success_count = 0
        fail_count = 0
        
        for json_file in sorted(json_files):
            if self.process_file(json_file):
                success_count += 1
            else:
                fail_count += 1
        
        print(f"\n{'='*60}")
        print(f"✅ 성공: {success_count}개")
        print(f"❌ 실패: {fail_count}개")
        print(f"{'='*60}")

    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()


def main():
    """메인 함수"""
    # 기본 경로 설정
    script_dir = Path(__file__).parent
    whisper_result_dir = script_dir.parent / "temp" / "whisper-result"
    
    if not whisper_result_dir.exists():
        print(f"❌ 디렉토리가 존재하지 않습니다: {whisper_result_dir}")
        return
    
    # 데이터베이스 연결 정보 (openai_store.py 참고)
    inserter = SermonDataInserter(
        host="localhost",
        port=5432,
        database="churchpastor",
        user="churchpastor",
        password="churchpastor",
    )
    
    try:
        # 디렉토리 내 모든 JSON 파일 처리
        inserter.process_directory(whisper_result_dir)
    finally:
        inserter.close()


if __name__ == "__main__":
    main()
