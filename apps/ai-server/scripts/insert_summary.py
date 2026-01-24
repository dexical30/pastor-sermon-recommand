#!/usr/bin/env python3
"""
sermon_chunk를 기반으로 sermon_summary를 생성하는 스크립트

1. sermon_id에 따라 sermon_chunk를 모두 불러옴
2. 각 chunk의 텍스트를 OpenAI로 요약
3. SERMON 타입으로 한 개씩 저장
"""

import os
import psycopg2
from psycopg2.extras import RealDictCursor
from typing import List, Optional, Tuple
from openai import OpenAI
from dotenv import load_dotenv
from concurrent.futures import ThreadPoolExecutor, as_completed

load_dotenv()


class SummaryInserter:
    """Chunk를 요약하여 sermon_summary에 저장하는 클래스"""

    def __init__(
        self,
        host: str = "localhost",
        port: int = 5432,
        database: str = "churchpastor",
        user: str = "churchpastor",
        password: str = "churchpastor",
        openai_api_key: str = None,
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
        self.client = OpenAI(api_key=openai_api_key or os.getenv("OPEN_API_KEY"))

    def get_sermon_list(self) -> List[dict]:
        """
        모든 sermon 목록을 조회합니다.
        
        Returns:
            sermon 목록
        """
        try:
            self.cursor.execute(
                """
                SELECT id, title
                FROM sermon
                WHERE "deletedAt" IS NULL
                ORDER BY id
                """
            )
            return self.cursor.fetchall()
        except Exception as e:
            print(f"❌ sermon 목록 조회 실패: {e}")
            return []

    def get_chunks_by_sermon_id(self, sermon_id: int) -> List[dict]:
        """
        특정 sermon의 모든 chunk를 조회합니다.
        
        Args:
            sermon_id: sermon ID
            
        Returns:
            chunk 목록
        """
        try:
            self.cursor.execute(
                """
                SELECT id, "sermonId", "startAt", "endAt", text
                FROM sermon_chunk
                WHERE "sermonId" = %s
                  AND "deletedAt" IS NULL
                ORDER BY "startAt"
                """,
                (sermon_id,),
            )
            return self.cursor.fetchall()
        except Exception as e:
            print(f"❌ chunk 조회 실패: {e}")
            return []

    def generate_summary(self, text: str, max_length: int = None) -> str:
        """
        OpenAI를 사용하여 텍스트를 요약합니다.
        
        Args:
            text: 요약할 텍스트
            max_length: 최대 길이 제한 (문자 수, None이면 제한 없음)
            
        Returns:
            요약된 텍스트
        """
        try:
            # 프롬프트 구성
            if max_length:
                user_content = f"다음 설교 내용을 참고하여 {max_length}자 이내로 요약해주세요.\n\n{text}"
            else:
                user_content = f"다음 설교 내용을 참고하여 요약해주세요.\n\n{text}"
            
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "당신은 설교 내용을 바탕으로 요약하는 도우미입니다.",
                    },
                    {
                        "role": "user",
                        "content": user_content,
                    },
                ],
                temperature=0.7,
                max_tokens=1000,
            )
            summary = response.choices[0].message.content or ""
            
            return summary
        except Exception as e:
            print(f"❌ 요약 생성 실패: {e}")
            return ""

    def insert_summary(
        self, sermon_id: int, summary: str, start_at: int, end_at: int, summary_type: str = "SERMON"
    ) -> bool:
        """
        요약을 sermon_summary 테이블에 저장합니다.
        
        Args:
            sermon_id: sermon ID
            summary: 요약 텍스트
            start_at: 시작 시간 (ms)
            end_at: 종료 시간 (ms)
            summary_type: summary 타입 ("CHUNK" 또는 "SERMON")
            
        Returns:
            성공 여부
        """
        try:
            self.cursor.execute(
                """
                INSERT INTO sermon_summary ("sermonId", "summary", "startAt", "endAt", "summaryType", "createdAt")
                VALUES (%s, %s, %s, %s, %s, NOW())
                """,
                (sermon_id, summary, start_at, end_at, summary_type),
            )
            self.conn.commit()
            return True
        except Exception as e:
            self.conn.rollback()
            print(f"❌ 요약 삽입 실패 (sermon_id={sermon_id}, start_at={start_at}, end_at={end_at}, type={summary_type}): {e}")
            return False

    def has_existing_summaries(self, sermon_id: int) -> bool:
        """
        해당 sermon에 기존 summary가 있는지 확인합니다 (CHUNK 또는 SERMON).
        
        Args:
            sermon_id: sermon ID
            
        Returns:
            summary 존재 여부
        """
        try:
            self.cursor.execute(
                """
                SELECT COUNT(*) as count
                FROM sermon_summary
                WHERE "sermonId" = %s
                """,
                (sermon_id,),
            )
            result = self.cursor.fetchone()
            return result["count"] > 0 if result else False
        except Exception as e:
            print(f"❌ summary 확인 실패: {e}")
            return False

    def delete_existing_summaries(self, sermon_id: int) -> int:
        """
        해당 sermon의 기존 summary를 모두 삭제합니다 (CHUNK와 SERMON 모두).
        
        Args:
            sermon_id: sermon ID
            
        Returns:
            삭제된 summary 개수
        """
        try:
            self.cursor.execute(
                """
                DELETE FROM sermon_summary
                WHERE "sermonId" = %s
                RETURNING id
                """,
                (sermon_id,),
            )
            deleted_summaries = self.cursor.fetchall()
            deleted_count = len(deleted_summaries)
            self.conn.commit()
            return deleted_count
        except Exception as e:
            self.conn.rollback()
            print(f"❌ summary 삭제 실패: {e}")
            return 0

    def process_sermon(self, sermon_id: int, delete_existing: bool = True) -> int:
        """
        특정 sermon의 chunk를 요약하여 저장합니다.
        
        Args:
            sermon_id: 처리할 sermon ID
            delete_existing: 기존 summary 삭제 여부 (기본값: True)
            
        Returns:
            생성된 summary 개수
        """
        print(f"\n📖 Sermon ID {sermon_id} 처리 시작...")

        # 기존 summary 확인 및 삭제
        if self.has_existing_summaries(sermon_id):
            if delete_existing:
                deleted_count = self.delete_existing_summaries(sermon_id)
                print(f"  🗑️  기존 summary {deleted_count}개 삭제됨")
            else:
                print(f"  ⚠️  기존 summary가 존재합니다. 건너뜁니다.")
                return 0

        # 모든 chunk 조회
        chunks = self.get_chunks_by_sermon_id(sermon_id)

        if not chunks:
            print(f"⚠️  Sermon ID {sermon_id}에 chunk가 없습니다.")
            return 0

        print(f"  총 {len(chunks)}개의 chunk를 처리합니다. (3개씩 묶어서 배치 처리)")

        chunk_summaries = []
        chunk_count = 0
        failed_count = 0

        # 청크를 3개씩 묶어서 처리
        chunk_group_size = 3
        total_groups = (len(chunks) + chunk_group_size - 1) // chunk_group_size

        # 그룹 데이터 준비
        group_data = []
        for group_idx in range(0, len(chunks), chunk_group_size):
            group_chunks = chunks[group_idx:group_idx + chunk_group_size]
            group_texts = [chunk["text"] for chunk in group_chunks]
            combined_text = " ".join(group_texts)
            group_start_at = group_chunks[0]["startAt"]
            group_end_at = group_chunks[-1]["endAt"]
            chunk_ids = [chunk["id"] for chunk in group_chunks]
            group_number = (group_idx // chunk_group_size) + 1
            
            group_data.append({
                "group_number": group_number,
                "chunk_ids": chunk_ids,
                "combined_text": combined_text,
                "start_at": group_start_at,
                "end_at": group_end_at,
            })

        # 배치로 병렬 처리
        print(f"  {total_groups}개 그룹을 배치로 처리 중...")
        with ThreadPoolExecutor(max_workers=5) as executor:
            # 모든 그룹에 대해 요약 생성 작업 제출
            future_to_group = {
                executor.submit(self.generate_summary, group["combined_text"], 100): group
                for group in group_data
            }

            # 완료된 작업부터 처리
            results = []
            for future in as_completed(future_to_group):
                group = future_to_group[future]
                try:
                    summary = future.result()
                    if summary:
                        results.append({
                            "summary": summary,
                            "start_at": group["start_at"],
                            "end_at": group["end_at"],
                            "group_number": group["group_number"],
                            "chunk_ids": group["chunk_ids"],
                        })
                        print(f"  [{group['group_number']}/{total_groups}] ✓ 요약 생성 완료 (길이: {len(summary)}자)")
                    else:
                        print(f"  [{group['group_number']}/{total_groups}] ❌ 요약 생성 실패")
                        failed_count += 1
                except Exception as e:
                    print(f"  [{group['group_number']}/{total_groups}] ❌ 요약 생성 중 오류: {e}")
                    failed_count += 1

        # 결과를 그룹 번호 순으로 정렬
        results.sort(key=lambda x: x["group_number"])

        # 정렬된 결과를 데이터베이스에 저장
        for result in results:
            if self.insert_summary(sermon_id, result["summary"], result["start_at"], result["end_at"], "CHUNK"):
                chunk_count += 1
                chunk_summaries.append(result["summary"])
            else:
                print(f"  [{result['group_number']}/{total_groups}] ❌ Summary 저장 실패")
                failed_count += 1

        # 모든 CHUNK summary를 합쳐서 SERMON 타입 summary 생성
        if chunk_summaries:
            print(f"\n  모든 CHUNK summary를 합쳐서 SERMON 타입 summary 생성 중...")
            combined_summaries = " ".join(chunk_summaries)
            
            # 합친 summary들을 다시 요약 (전체 요약이므로 길이 제한 없음)
            sermon_summary = self.generate_summary(combined_summaries, max_length=None)

            if not sermon_summary:
                print(f"  ❌ SERMON 타입 summary 생성 실패")
            else:
                # 전체 sermon의 시간 범위
                sermon_start_at = chunks[0]["startAt"] if chunks else 0
                sermon_end_at = chunks[-1]["endAt"] if chunks else 0

                # SERMON 타입으로 저장
                if self.insert_summary(sermon_id, sermon_summary, sermon_start_at, sermon_end_at, "SERMON"):
                    print(f"  ✓ SERMON 타입 summary 저장 완료 (길이: {len(sermon_summary)}자)")
                    chunk_count += 1  # SERMON summary도 카운트에 포함
                else:
                    print(f"  ❌ SERMON 타입 summary 저장 실패")
                    failed_count += 1

        print(f"✅ Sermon ID {sermon_id} 완료: 총 {chunk_count}개 summary 생성 (CHUNK: {len(chunk_summaries)}개, SERMON: 1개)")
        if failed_count > 0:
            print(f"  ⚠️  실패: {failed_count}개")

        return chunk_count

    def process_all(self) -> dict:
        """
        모든 sermon의 chunk를 요약합니다.
        
        Returns:
            처리 통계
        """
        print("\n📚 모든 sermon 처리 시작...")

        sermons = self.get_sermon_list()

        if not sermons:
            print("⚠️  처리할 sermon이 없습니다.")
            return {"processed": 0, "total_summaries": 0, "failed": 0}

        print(f"총 {len(sermons)}개의 sermon을 처리합니다.\n")

        total_summaries = 0
        total_failed = 0
        processed_sermons = 0

        for sermon in sermons:
            print(f"\n{'='*60}")
            print(f"Sermon ID: {sermon['id']} - {sermon['title']}")
            print(f"{'='*60}")

            count = self.process_sermon(sermon["id"])
            if count > 0:
                total_summaries += count
                processed_sermons += 1
            else:
                total_failed += 1

        print(f"\n{'='*60}")
        print(f"✅ 전체 완료:")
        print(f"   - 처리된 sermon: {processed_sermons}개")
        print(f"   - 총 생성된 summary: {total_summaries}개")
        print(f"{'='*60}")

        return {
            "processed": processed_sermons,
            "total_summaries": total_summaries,
            "failed": total_failed,
        }

    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()


def main():
    """메인 함수"""
    # 데이터베이스 연결 정보
    inserter = SummaryInserter(
        host="localhost",
        port=5432,
        database="churchpastor",
        user="churchpastor",
        password="churchpastor",
        openai_api_key=os.getenv("OPEN_API_KEY"),
    )

    try:
        # 모든 sermon 처리
        inserter.process_all()

        # 특정 sermon만 처리하려면 아래 주석 해제
        # test_sermon_id = 1
        # print(f"\n🧪 테스트 모드: Sermon ID {test_sermon_id}")
        # inserter.process_sermon(test_sermon_id, delete_existing=True)

    finally:
        inserter.close()


if __name__ == "__main__":
    main()
