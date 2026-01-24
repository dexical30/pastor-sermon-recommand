#!/usr/bin/env python3
"""
sermon_chunk_corrected.csv 파일을 읽어서 sermon_chunk 테이블의 text 필드를 업데이트하는 스크립트

1. CSV 파일을 순서대로 읽음
2. 각 행의 id와 text를 추출
3. 해당 id의 sermon_chunk 레코드의 text 필드를 업데이트
"""

import csv
import psycopg2
from psycopg2.extras import RealDictCursor
from pathlib import Path
from typing import Optional


class ChunkTextUpdater:
    """CSV 파일의 텍스트로 chunk 테이블을 업데이트하는 클래스"""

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

    def update_chunk_text_from_csv(self, csv_path: str) -> None:
        """
        CSV 파일을 읽어서 chunk 테이블의 text 필드를 업데이트합니다.
        
        Args:
            csv_path: CSV 파일 경로
        """
        csv_file = Path(csv_path)
        
        if not csv_file.exists():
            print(f"❌ CSV 파일을 찾을 수 없습니다: {csv_path}")
            return
        
        print(f"📖 CSV 파일 읽기 시작: {csv_path}")
        
        updated_count = 0
        not_found_count = 0
        error_count = 0
        
        try:
            with open(csv_file, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                
                for row_num, row in enumerate(reader, start=2):  # 헤더 제외하고 2부터 시작
                    try:
                        chunk_id = int(row['id'])
                        new_text = row['text']
                        
                        # 해당 id의 chunk가 존재하는지 확인
                        self.cursor.execute(
                            """
                            SELECT id, text
                            FROM sermon_chunk
                            WHERE id = %s
                            """,
                            (chunk_id,)
                        )
                        
                        existing_chunk = self.cursor.fetchone()
                        
                        if not existing_chunk:
                            print(f"⚠️  ID {chunk_id} (행 {row_num}): chunk를 찾을 수 없습니다")
                            not_found_count += 1
                            continue
                        
                        # text 필드 업데이트
                        self.cursor.execute(
                            """
                            UPDATE sermon_chunk
                            SET text = %s, "updatedAt" = NOW()
                            WHERE id = %s
                            """,
                            (new_text, chunk_id)
                        )
                        
                        updated_count += 1
                        
                        # 진행 상황 출력 (100개마다)
                        if updated_count % 100 == 0:
                            print(f"✅ 진행 중... {updated_count}개 업데이트 완료")
                    
                    except ValueError as e:
                        print(f"❌ 행 {row_num}: ID 파싱 오류 - {e}")
                        error_count += 1
                        continue
                    except Exception as e:
                        print(f"❌ 행 {row_num}: 업데이트 오류 - {e}")
                        error_count += 1
                        continue
            
            # 모든 변경사항 커밋
            self.conn.commit()
            
            print("\n" + "="*50)
            print("📊 업데이트 완료")
            print(f"✅ 성공: {updated_count}개")
            print(f"⚠️  찾을 수 없음: {not_found_count}개")
            print(f"❌ 오류: {error_count}개")
            print("="*50)
            
        except Exception as e:
            self.conn.rollback()
            print(f"❌ CSV 파일 처리 중 오류 발생: {e}")
            raise

    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()


def main():
    """메인 함수"""
    # CSV 파일 경로 (스크립트 기준 상대 경로)
    script_dir = Path(__file__).parent
    csv_path = script_dir.parent / "temp" / "update-sermon" / "sermon_chunk_corrected.csv"
    
    updater = ChunkTextUpdater()
    
    try:
        updater.update_chunk_text_from_csv(str(csv_path))
    finally:
        updater.close()


if __name__ == "__main__":
    main()
