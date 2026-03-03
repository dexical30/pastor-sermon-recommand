#!/usr/bin/env python3
"""
sermon_timeline을 기반으로 sermon_chunk를 생성하는 스크립트

1. sermon_timeline을 30개씩 쿼리
2. 텍스트를 합쳐가며 tiktoken으로 300 token인지 계산
3. 300 token 넘어가는 경우 300 token에 맞게 문자를 슬라이스
4. 해당 문자열의 뒤에서 20%를 카피
5. 문자열을 chunk 테이블에 삽입
6. 20% 카피한 문자열을 시작으로 1번을 반복. 해당 sermon의 모든 것을 읽을 때까지 반복
"""

import psycopg2
from psycopg2.extras import RealDictCursor
from typing import List, Optional, Tuple
import tiktoken
import re


class ChunkInserter:
    """Timeline을 기반으로 Chunk를 생성하는 클래스"""

    def __init__(
        self,
        host: str = "localhost",
        port: int = 5432,
        database: str = "churchpastor",
        user: str = "churchpastor",
        password: str = "churchpastor",
        max_chunks: Optional[int] = None,  # 테스트용: 최대 chunk 개수 제한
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
        
        # tiktoken 인코더 초기화 (OpenAI의 기본 인코딩)
        self.encoding = tiktoken.get_encoding("cl100k_base")
        
        # 설정값
        self.timeline_batch_size = 30  # 한 번에 가져올 timeline 개수
        self.max_tokens = 300  # 최대 토큰 수
        self.overlap_ratio = 0.2  # 20% 오버랩
        self.max_chunks = max_chunks  # 테스트용: 최대 chunk 개수 제한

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

    def get_timelines_batch(
        self, 
        sermon_id: int, 
        offset: int = 0, 
        limit: int = 30
    ) -> List[dict]:
        """
        sermon_timeline을 배치로 조회합니다.
        
        Args:
            sermon_id: sermon ID
            offset: 시작 위치
            limit: 가져올 개수
            
        Returns:
            timeline 목록
        """
        try:
            self.cursor.execute(
                """
                SELECT id, "sermonId", "startAt", "endAt", text, confidence
                FROM sermon_timeline
                WHERE "sermonId" = %s
                ORDER BY "startAt"
                LIMIT %s OFFSET %s
                """,
                (sermon_id, limit, offset),
            )
            return self.cursor.fetchall()
        except Exception as e:
            print(f"❌ timeline 조회 실패: {e}")
            return []

    def count_tokens(self, text: str) -> int:
        """
        텍스트의 토큰 수를 계산합니다.
        
        Args:
            text: 토큰 수를 계산할 텍스트
            
        Returns:
            토큰 수
        """
        return len(self.encoding.encode(text))

    def slice_text_to_tokens(self, text: str, max_tokens: int) -> str:
        """
        텍스트를 최대 토큰 수에 맞게 슬라이스합니다.
        한글 깨짐을 방지하기 위해 문장 단위로 슬라이스합니다.
        
        Args:
            text: 슬라이스할 텍스트
            max_tokens: 최대 토큰 수
            
        Returns:
            슬라이스된 텍스트
        """
        if not text:
            return ""
        
        # 전체 토큰 수 계산
        total_tokens = self.count_tokens(text)
        if total_tokens <= max_tokens:
            return text
        
        # 문장 구분자로 분리 (한글 문장 구분자: . ! ?)
        # 문장 구분자로 분리하되, 구분자도 포함
        sentences = re.split(r'([.!?。！？]\s*)', text)
        
        # 구분자와 문장을 다시 결합
        combined_sentences = []
        for i in range(0, len(sentences) - 1, 2):
            if i + 1 < len(sentences):
                combined_sentences.append(sentences[i] + sentences[i + 1])
            else:
                combined_sentences.append(sentences[i])
        if len(sentences) % 2 == 1:
            combined_sentences.append(sentences[-1])
        
        # 문장 단위로 합치면서 토큰 수 확인
        result = ""
        for sentence in combined_sentences:
            if not sentence.strip():
                continue
            
            candidate = result + sentence if result else sentence
            token_count = self.count_tokens(candidate)
            
            if token_count <= max_tokens:
                result = candidate
            else:
                # 이 문장을 추가하면 초과하므로, 이전까지 반환
                break
        
        # 문장 단위로 슬라이스해도 여전히 초과하는 경우, 문자 단위로 슬라이스
        if not result or self.count_tokens(result) > max_tokens:
            # 문자 단위로 슬라이스 (안전하게)
            text_length = len(text)
            for i in range(text_length, 0, -1):
                candidate = text[:i]
                token_count = self.count_tokens(candidate)
                if token_count <= max_tokens:
                    result = candidate
                    break
            
            # 여전히 찾지 못한 경우 (거의 없음)
            if not result:
                result = text[0] if text else ""
        
        return result

    def get_overlap_text(self, text: str) -> str:
        """
        텍스트의 뒤에서 20%를 추출합니다.
        한글 깨짐을 방지하기 위해 문장 단위로 슬라이스합니다.
        정확히 20%에 가까운 값을 찾습니다.
        
        Args:
            text: 원본 텍스트
            
        Returns:
            뒤에서 20% 텍스트
        """
        if not text:
            return ""
        
        # 전체 토큰 수 계산
        total_tokens = self.count_tokens(text)
        target_tokens = int(total_tokens * self.overlap_ratio)
        
        if target_tokens == 0:
            return ""
        
        # 문장 구분자로 분리 (한글 문장 구분자: . ! ?)
        # 문장 구분자로 분리하되, 구분자도 포함
        sentences = re.split(r'([.!?。！？]\s*)', text)
        
        # 구분자와 문장을 다시 결합
        combined_sentences = []
        for i in range(0, len(sentences) - 1, 2):
            if i + 1 < len(sentences):
                combined_sentences.append(sentences[i] + sentences[i + 1])
            else:
                combined_sentences.append(sentences[i])
        if len(sentences) % 2 == 1:
            combined_sentences.append(sentences[-1])
        
        # 뒤에서부터 문장 단위로 합치면서 토큰 수 확인
        # 20%에 가장 가까운 값을 찾기 위해 모든 조합을 시도
        best_result = ""
        best_diff = float('inf')
        
        # 뒤에서부터 문장을 하나씩 추가하면서 20%에 가장 가까운 조합 찾기
        for i in range(len(combined_sentences)):
            candidate = "".join(combined_sentences[-(i+1):])
            if not candidate.strip():
                continue
            
            token_count = self.count_tokens(candidate)
            diff = abs(token_count - target_tokens)
            
            # 20%를 넘지 않으면서 가장 가까운 값 선택
            if token_count <= target_tokens * 1.1:  # 20%의 110%까지 허용
                if diff < best_diff:
                    best_result = candidate
                    best_diff = diff
            elif token_count > target_tokens * 1.1 and best_result:
                # 20%를 넘어가면 이전 결과 반환
                break
        
        # 문장 단위로 찾지 못한 경우, 문자 단위로 슬라이스
        if not best_result or self.count_tokens(best_result) < target_tokens * 0.8:
            # 문자 단위로 슬라이스 (안전하게)
            text_length = len(text)
            best_result = ""
            best_diff = float('inf')
            
            for i in range(text_length):
                candidate = text[i:]
                token_count = self.count_tokens(candidate)
                diff = abs(token_count - target_tokens)
                
                # 20%를 넘지 않으면서 가장 가까운 값 선택
                if token_count <= target_tokens * 1.1:
                    if diff < best_diff:
                        best_result = candidate
                        best_diff = diff
                elif token_count > target_tokens * 1.1 and best_result:
                    break
        
        # 결과가 비어있으면 최소한 마지막 문자는 반환
        if not best_result and len(text) > 0:
            best_result = text[-1]
        
        return best_result

    def get_all_timelines(self, sermon_id: int) -> List[dict]:
        """
        sermon의 모든 timeline을 조회합니다.
        
        Args:
            sermon_id: sermon ID
            
        Returns:
            timeline 목록
        """
        try:
            self.cursor.execute(
                """
                SELECT id, "sermonId", "startAt", "endAt", text, confidence
                FROM sermon_timeline
                WHERE "sermonId" = %s
                ORDER BY "startAt"
                """,
                (sermon_id,),
            )
            return self.cursor.fetchall()
        except Exception as e:
            print(f"❌ timeline 조회 실패: {e}")
            return []

    def process_sermon(self, sermon_id: int, delete_existing: bool = False) -> int:
        """
        특정 sermon의 timeline을 처리하여 chunk를 생성합니다.
        
        Args:
            sermon_id: 처리할 sermon ID
            delete_existing: 기존 chunk 삭제 여부
            
        Returns:
            생성된 chunk 개수
        """
        print(f"\n📖 Sermon ID {sermon_id} 처리 시작...")
        
        # 기존 chunk 확인 및 삭제
        if self.has_existing_chunks(sermon_id):
            if delete_existing:
                deleted_count = self.delete_existing_chunks(sermon_id)
                print(f"  🗑️  기존 chunk {deleted_count}개 삭제됨")
            else:
                # 사용자에게 삭제 여부 확인
                response = input(f"  ⚠️  기존 chunk 데이터가 있습니다. 삭제하시겠습니까? (y/N): ").strip().lower()
                if response == 'y' or response == 'yes':
                    deleted_count = self.delete_existing_chunks(sermon_id)
                    print(f"  🗑️  기존 chunk {deleted_count}개 삭제됨")
                else:
                    print(f"  ⏭️  기존 chunk 유지하고 건너뜁니다.")
                    return 0
        
        # 모든 timeline 조회
        all_timelines = self.get_all_timelines(sermon_id)
        
        if not all_timelines:
            print(f"⚠️  Sermon ID {sermon_id}에 timeline이 없습니다.")
            return 0
        
        print(f"  총 {len(all_timelines)}개의 timeline을 처리합니다.")
        
        chunk_count = 0
        overlap_text = ""  # 이전 chunk의 20% 오버랩 텍스트
        current_text = overlap_text
        current_timelines = []
        start_at = None
        end_at = None
        
        # 중복 체크를 위한 timeline ID 추적 (테스트용)
        processed_timeline_ids = set()
        
        # timeline들을 순회하며 텍스트 합치기
        for timeline in all_timelines:
            timeline_text = timeline["text"]
            
            # 오버랩 텍스트가 있으면 공백 추가하여 테스트
            if current_text:
                test_text = current_text + " " + timeline_text
            else:
                test_text = timeline_text
            
            # 토큰 수 계산
            token_count = self.count_tokens(test_text)
            
            if token_count <= self.max_tokens:
                # 300 토큰 이하이면 추가
                if current_text:
                    current_text = current_text + " " + timeline_text
                else:
                    current_text = timeline_text
                current_timelines.append(timeline)
                
                if start_at is None:
                    start_at = timeline["startAt"]
                end_at = timeline["endAt"]
            else:
                # 300 토큰을 넘으면 현재까지의 텍스트로 chunk 생성
                if current_text:
                    # 300 토큰에 맞게 슬라이스
                    sliced_text = self.slice_text_to_tokens(current_text, self.max_tokens)
                    
                    # 중복 체크 (테스트용)
                    timeline_ids = [t["id"] for t in current_timelines]
                    duplicate_ids = [tid for tid in timeline_ids if tid in processed_timeline_ids]
                    if duplicate_ids:
                        print(f"  ⚠️  중복 감지! Timeline IDs: {duplicate_ids}")
                    
                    # chunk 삽입
                    if self.insert_chunk(sermon_id, start_at, end_at, sliced_text, current_timelines):
                        chunk_count += 1
                        token_count_actual = self.count_tokens(sliced_text)
                        timeline_count = len(current_timelines)
                        print(f"  ✓ Chunk {chunk_count} 생성 (토큰: {token_count_actual}, Timeline: {timeline_count}개, 시간: {start_at}ms ~ {end_at}ms)")
                        
                        # 처리된 timeline ID 기록
                        processed_timeline_ids.update(timeline_ids)
                        
                        # 테스트 모드: 최대 chunk 개수 제한
                        if self.max_chunks and chunk_count >= self.max_chunks:
                            print(f"  🛑 테스트 모드: 최대 {self.max_chunks}개 chunk 생성 완료")
                            return chunk_count
                    
                    # 오버랩 텍스트 추출 (20%)
                    overlap_text = self.get_overlap_text(sliced_text)
                    
                    # 디버깅: 오버랩 비율 확인
                    if overlap_text:
                        sliced_tokens = self.count_tokens(sliced_text)
                        overlap_tokens = self.count_tokens(overlap_text)
                        overlap_percentage = (overlap_tokens / sliced_tokens * 100) if sliced_tokens > 0 else 0
                        if overlap_percentage > 25:  # 25% 이상이면 경고
                            print(f"  ⚠️  오버랩 비율이 높습니다: {overlap_percentage:.1f}% (목표: 20%)")
                    
                    # 현재 timeline부터 다시 시작
                    current_text = overlap_text + " " + timeline_text if overlap_text else timeline_text
                    current_timelines = [timeline]
                    start_at = timeline["startAt"]
                    end_at = timeline["endAt"]
                else:
                    # current_text가 비어있으면 현재 timeline만으로도 300 토큰 초과
                    # 강제로 슬라이스
                    sliced_text = self.slice_text_to_tokens(timeline_text, self.max_tokens)
                    
                    # 중복 체크 (테스트용)
                    if timeline["id"] in processed_timeline_ids:
                        print(f"  ⚠️  중복 감지! Timeline ID: {timeline['id']}")
                    
                    if self.insert_chunk(sermon_id, timeline["startAt"], timeline["endAt"], sliced_text, [timeline]):
                        chunk_count += 1
                        token_count_actual = self.count_tokens(sliced_text)
                        print(f"  ✓ Chunk {chunk_count} 생성 (토큰: {token_count_actual}, Timeline: 1개, 시간: {timeline['startAt']}ms ~ {timeline['endAt']}ms)")
                        
                        # 처리된 timeline ID 기록
                        processed_timeline_ids.add(timeline["id"])
                        
                        # 테스트 모드: 최대 chunk 개수 제한
                        if self.max_chunks and chunk_count >= self.max_chunks:
                            print(f"  🛑 테스트 모드: 최대 {self.max_chunks}개 chunk 생성 완료")
                            return chunk_count
                    
                    overlap_text = self.get_overlap_text(sliced_text)
                    current_text = overlap_text
                    current_timelines = []
                    start_at = None
                    end_at = None
        
        # 마지막 남은 텍스트가 있으면 chunk 생성
        if current_text:
            # current_timelines가 비어있으면 마지막 timeline 사용
            if not current_timelines and all_timelines:
                last_timeline = all_timelines[-1]
                current_timelines = [last_timeline]
                if start_at is None:
                    start_at = last_timeline["startAt"]
                if end_at is None:
                    end_at = last_timeline["endAt"]
            
            if current_timelines:
                sliced_text = self.slice_text_to_tokens(current_text, self.max_tokens)
                
                # 중복 체크 (테스트용)
                timeline_ids = [t["id"] for t in current_timelines]
                duplicate_ids = [tid for tid in timeline_ids if tid in processed_timeline_ids]
                if duplicate_ids:
                    print(f"  ⚠️  중복 감지! Timeline IDs: {duplicate_ids}")
                
                if self.insert_chunk(sermon_id, start_at, end_at, sliced_text, current_timelines):
                    chunk_count += 1
                    token_count_actual = self.count_tokens(sliced_text)
                    timeline_count = len(current_timelines)
                    print(f"  ✓ Chunk {chunk_count} 생성 (토큰: {token_count_actual}, Timeline: {timeline_count}개, 시간: {start_at}ms ~ {end_at}ms)")
                    
                    # 처리된 timeline ID 기록
                    processed_timeline_ids.update(timeline_ids)
            else:
                print(f"  ⚠️  마지막 텍스트가 있지만 timeline 정보가 없습니다: {current_text[:50]}...")
        
        # 처리되지 않은 timeline이 있는지 확인
        all_timeline_ids = {t["id"] for t in all_timelines}
        unprocessed_ids = all_timeline_ids - processed_timeline_ids
        if unprocessed_ids:
            print(f"  ⚠️  처리되지 않은 Timeline IDs: {sorted(list(unprocessed_ids))}")
        
        print(f"✅ Sermon ID {sermon_id} 완료: 총 {chunk_count}개 chunk 생성")
        return chunk_count

    def insert_chunk(
        self,
        sermon_id: int,
        start_at: int,
        end_at: int,
        text: str,
        timelines: List[dict]
    ) -> bool:
        """
        chunk를 데이터베이스에 삽입합니다.
        
        Args:
            sermon_id: sermon ID
            start_at: 시작 시간 (ms)
            end_at: 종료 시간 (ms)
            text: chunk 텍스트
            timelines: 해당 chunk에 포함된 timeline 목록
            
        Returns:
            성공 여부
        """
        try:
            # 평균 confidence 계산
            if timelines:
                avg_confidence = sum(t["confidence"] for t in timelines) / len(timelines)
            else:
                avg_confidence = 0.0
            
            self.cursor.execute(
                """
                INSERT INTO sermon_chunk (
                    "sermonId", "startAt", "endAt", text, 
                    "avgLogprob", "noSpeechRatio", "createdAt", "updatedAt"
                )
                VALUES (%s, %s, %s, %s, %s, %s, NOW(), NOW())
                RETURNING id
                """,
                (
                    sermon_id,
                    start_at,
                    end_at,
                    text,
                    None,  # avgLogprob는 나중에 계산 가능
                    1.0 - avg_confidence,  # noSpeechRatio (confidence의 반대)
                ),
            )
            result = self.cursor.fetchone()
            self.conn.commit()
            return result is not None
        except Exception as e:
            self.conn.rollback()
            print(f"❌ chunk 삽입 실패: {e}")
            return False

    def has_existing_chunks(self, sermon_id: int) -> bool:
        """
        해당 sermon에 기존 chunk가 있는지 확인합니다.
        
        Args:
            sermon_id: sermon ID
            
        Returns:
            chunk 존재 여부
        """
        try:
            self.cursor.execute(
                """
                SELECT COUNT(*) as count
                FROM sermon_chunk
                WHERE "sermonId" = %s
                """,
                (sermon_id,),
            )
            result = self.cursor.fetchone()
            return result["count"] > 0 if result else False
        except Exception as e:
            print(f"❌ chunk 확인 실패: {e}")
            return False

    def delete_existing_chunks(self, sermon_id: int) -> int:
        """
        해당 sermon의 기존 chunk를 삭제합니다 (hard delete).
        sermon_chunk_vector도 함께 삭제됩니다.
        
        Args:
            sermon_id: sermon ID
            
        Returns:
            삭제된 chunk 개수
        """
        try:
            # 먼저 관련된 sermon_chunk_vector 삭제
            self.cursor.execute(
                """
                DELETE FROM sermon_chunk_vector
                WHERE "chunkId" IN (
                    SELECT id FROM sermon_chunk
                    WHERE "sermonId" = %s
                )
                """,
                (sermon_id,),
            )
            vector_deleted = self.cursor.rowcount
            
            # sermon_chunk 삭제 (hard delete)
            self.cursor.execute(
                """
                DELETE FROM sermon_chunk
                WHERE "sermonId" = %s
                RETURNING id
                """,
                (sermon_id,),
            )
            deleted_chunks = self.cursor.fetchall()
            deleted_count = len(deleted_chunks)
            self.conn.commit()
            
            if vector_deleted > 0:
                print(f"  🗑️  관련 임베딩 {vector_deleted}개도 함께 삭제됨")
            
            return deleted_count
        except Exception as e:
            self.conn.rollback()
            print(f"❌ chunk 삭제 실패: {e}")
            return 0

    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()


def main():
    """메인 함수"""
    # 데이터베이스 연결 정보
    inserter = ChunkInserter(
        host="localhost",
        port=5432,
        database="churchpastor",
        user="churchpastor",
        password="churchpastor",
    )
    
    try:
        # 모든 sermon 처리
        print("\n📚 모든 sermon 처리 시작...")
        sermons = inserter.get_sermon_list()
        
        if not sermons:
            print("⚠️  처리할 sermon이 없습니다.")
            return
        
        print(f"총 {len(sermons)}개의 sermon을 처리합니다.\n")
        
        total_chunks = 0
        processed_count = 0
        skipped_count = 0
        
        for sermon in sermons:
            print(f"\n{'='*60}")
            print(f"Sermon ID: {sermon['id']} - {sermon['title']}")
            print(f"{'='*60}")
            
            chunks = inserter.process_sermon(sermon["id"])
            
            if chunks > 0:
                total_chunks += chunks
                processed_count += 1
            else:
                skipped_count += 1
        
        print(f"\n{'='*60}")
        print(f"✅ 전체 완료:")
        print(f"   - 처리된 sermon: {processed_count}개")
        print(f"   - 건너뛴 sermon: {skipped_count}개")
        print(f"   - 총 생성된 chunk: {total_chunks}개")
        print(f"{'='*60}")
        
        # 테스트 모드: 특정 sermon만 처리하려면 아래 주석 해제
        # test_sermon_id = 10
        # print(f"\n🧪 테스트 모드: Sermon ID {test_sermon_id}만 처리합니다.\n")
        # 
        # sermons = inserter.get_sermon_list()
        # test_sermon = next((s for s in sermons if s["id"] == test_sermon_id), None)
        # 
        # if not test_sermon:
        #     print(f"❌ Sermon ID {test_sermon_id}를 찾을 수 없습니다.")
        #     return
        # 
        # print(f"{'='*60}")
        # print(f"Sermon ID: {test_sermon['id']} - {test_sermon['title']}")
        # print(f"{'='*60}")
        # 
        # chunks = inserter.process_sermon(test_sermon_id)
        # 
        # print(f"\n{'='*60}")
        # print(f"✅ 테스트 완료:")
        # print(f"   - 생성된 chunk: {chunks}개")
        # print(f"{'='*60}")
        
    finally:
        inserter.close()


if __name__ == "__main__":
    main()
