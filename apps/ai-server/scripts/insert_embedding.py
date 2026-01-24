#!/usr/bin/env python3
"""
sermon_chunk를 OpenAI로 임베딩하여 sermon_chunk_vector 테이블에 저장하는 스크립트
"""

import os
import psycopg2
from psycopg2.extras import RealDictCursor
from typing import List, Optional
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()


class EmbeddingInserter:
    """Chunk를 임베딩하여 저장하는 클래스"""

    EMBEDDING_MODEL = "text-embedding-3-small"
    EMBEDDING_DIMENSION = 1536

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

        self._init_pgvector()

    def _init_pgvector(self):
        """pgvector 확장 활성화"""
        self.cursor.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        self.conn.commit()

    def _generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """
        OpenAI API를 사용하여 배치 임베딩 생성
        
        Args:
            texts: 임베딩할 텍스트 리스트
            
        Returns:
            임베딩 벡터 리스트
        """
        response = self.client.embeddings.create(
            model=self.EMBEDDING_MODEL,
            input=texts,
            dimensions=self.EMBEDDING_DIMENSION,
        )
        return [item.embedding for item in response.data]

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

    def get_chunks_without_embedding(self, sermon_id: Optional[int] = None) -> List[dict]:
        """
        임베딩이 없는 chunk를 조회합니다.
        
        Args:
            sermon_id: 특정 sermon ID (None이면 전체)
            
        Returns:
            chunk 목록
        """
        try:
            if sermon_id:
                self.cursor.execute(
                    """
                    SELECT sc.id, sc."sermonId", sc.text
                    FROM sermon_chunk sc
                    LEFT JOIN sermon_chunk_vector scv ON sc.id = scv."chunkId"
                    WHERE sc."sermonId" = %s 
                      AND sc."deletedAt" IS NULL
                      AND scv.id IS NULL
                    ORDER BY sc."startAt"
                    """,
                    (sermon_id,),
                )
            else:
                self.cursor.execute(
                    """
                    SELECT sc.id, sc."sermonId", sc.text
                    FROM sermon_chunk sc
                    LEFT JOIN sermon_chunk_vector scv ON sc.id = scv."chunkId"
                    WHERE sc."deletedAt" IS NULL
                      AND scv.id IS NULL
                    ORDER BY sc."sermonId", sc."startAt"
                    """
                )
            return self.cursor.fetchall()
        except Exception as e:
            print(f"❌ chunk 조회 실패: {e}")
            return []

    def insert_embedding(self, chunk_id: int, embedding: List[float]) -> bool:
        """
        임베딩을 데이터베이스에 저장합니다.
        
        Args:
            chunk_id: chunk ID
            embedding: 임베딩 벡터
            
        Returns:
            성공 여부
        """
        try:
            # pgvector 형식으로 변환: [1.0,2.0,3.0,...]
            embedding_str = f"[{','.join(map(str, embedding))}]"
            
            self.cursor.execute(
                """
                INSERT INTO sermon_chunk_vector ("chunkId", embedding, "createdAt")
                VALUES (%s, %s::vector, NOW())
                """,
                (chunk_id, embedding_str),
            )
            self.conn.commit()
            return True
        except Exception as e:
            self.conn.rollback()
            print(f"❌ 임베딩 삽입 실패 (chunk_id={chunk_id}): {e}")
            return False

    def process_sermon(self, sermon_id: int) -> int:
        """
        특정 sermon의 chunk를 임베딩합니다.
        
        Args:
            sermon_id: 처리할 sermon ID
            
        Returns:
            처리된 chunk 개수
        """
        print(f"\n📖 Sermon ID {sermon_id} 처리 시작...")
        
        # 임베딩이 없는 chunk 조회
        chunks = self.get_chunks_without_embedding(sermon_id)
        
        if not chunks:
            print(f"  ⏭️  임베딩할 chunk가 없습니다.")
            return 0
        
        print(f"  총 {len(chunks)}개의 chunk를 임베딩합니다.")
        
        # 배치 처리
        batch_size = 100
        processed_count = 0
        failed_count = 0
        
        for i in range(0, len(chunks), batch_size):
            batch_chunks = chunks[i : i + batch_size]
            texts = [chunk["text"] for chunk in batch_chunks]
            
            try:
                # 배치로 임베딩 생성
                embeddings = self._generate_embeddings_batch(texts)
                
                # 각 chunk에 임베딩 저장
                for chunk, embedding in zip(batch_chunks, embeddings):
                    if self.insert_embedding(chunk["id"], embedding):
                        processed_count += 1
                    else:
                        failed_count += 1
                
                current = min(i + batch_size, len(chunks))
                print(f"  ✓ 진행: {current}/{len(chunks)} ({processed_count}개 성공, {failed_count}개 실패)")
                
            except Exception as e:
                print(f"  ❌ 배치 처리 실패: {e}")
                failed_count += len(batch_chunks)
        
        print(f"✅ Sermon ID {sermon_id} 완료: {processed_count}개 임베딩 생성")
        if failed_count > 0:
            print(f"  ⚠️  실패: {failed_count}개")
        
        return processed_count

    def process_all(self) -> dict:
        """
        모든 sermon의 chunk를 임베딩합니다.
        
        Returns:
            처리 통계
        """
        print("\n📚 모든 sermon 처리 시작...")
        
        sermons = self.get_sermon_list()
        
        if not sermons:
            print("⚠️  처리할 sermon이 없습니다.")
            return {"processed": 0, "total_chunks": 0, "failed": 0}
        
        print(f"총 {len(sermons)}개의 sermon을 처리합니다.\n")
        
        total_chunks = 0
        total_failed = 0
        processed_sermons = 0
        
        for sermon in sermons:
            print(f"\n{'='*60}")
            print(f"Sermon ID: {sermon['id']} - {sermon['title']}")
            print(f"{'='*60}")
            
            # 각 sermon의 chunk 개수 확인
            chunks = self.get_chunks_without_embedding(sermon["id"])
            
            if chunks:
                count = self.process_sermon(sermon["id"])
                total_chunks += count
                if count > 0:
                    processed_sermons += 1
            else:
                print(f"  ⏭️  임베딩할 chunk가 없습니다.")
        
        print(f"\n{'='*60}")
        print(f"✅ 전체 완료:")
        print(f"   - 처리된 sermon: {processed_sermons}개")
        print(f"   - 총 생성된 임베딩: {total_chunks}개")
        print(f"{'='*60}")
        
        return {
            "processed": processed_sermons,
            "total_chunks": total_chunks,
            "failed": total_failed,
        }

    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()


def main():
    """메인 함수"""
    # 데이터베이스 연결 정보
    inserter = EmbeddingInserter(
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
        # test_sermon_id = 6
        # print(f"🧪 테스트 모드: Sermon ID {test_sermon_id}")
        # inserter.process_sermon(test_sermon_id)
        
    finally:
        inserter.close()


if __name__ == "__main__":
    main()
