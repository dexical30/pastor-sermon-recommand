import os
import psycopg2
from psycopg2.extras import RealDictCursor
from typing import List, Optional
from openai import OpenAI
from dotenv import load_dotenv
from src.entity.segment import Segment

load_dotenv()


class OpenAIStore:
    """OpenAI 임베딩 + PostgreSQL/pgvector를 사용하는 Store 클래스"""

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

    def _generate_embedding(self, text: str) -> List[float]:
        """OpenAI API를 사용하여 임베딩 생성"""
        response = self.client.embeddings.create(
            model=self.EMBEDDING_MODEL,
            input=text,
            dimensions=self.EMBEDDING_DIMENSION,
        )
        return response.data[0].embedding

    def _generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """OpenAI API를 사용하여 배치 임베딩 생성"""
        response = self.client.embeddings.create(
            model=self.EMBEDDING_MODEL,
            input=texts,
            dimensions=self.EMBEDDING_DIMENSION,
        )
        return [item.embedding for item in response.data]

    def insert_sermon_timelines(self, sermon_id: int, segments: List[Segment]):
        """Segment 리스트를 sermon_timeline 테이블에 저장합니다."""
        for segment in segments:
            self.cursor.execute(
                """
                INSERT INTO sermon_timeline ("sermonId", "startAt", "endAt", text, confidence)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    sermon_id,
                    int(segment.start * 1000),  # 초 -> ms
                    int(segment.end * 1000),
                    segment.text,
                    1.0 - segment.no_speech_prob,  # 신뢰도로 변환
                ),
            )
        self.conn.commit()

    def start_chunking(self, sermon_id: int, chunk_size: int = 10):
        """sermon_timeline을 청크 단위로 묶어서 sermon_chunk에 저장합니다."""
        self.cursor.execute(
            """
            SELECT id, "startAt", "endAt", text, confidence
            FROM sermon_timeline
            WHERE "sermonId" = %s
            ORDER BY "startAt"
            """,
            (sermon_id,),
        )
        timelines = self.cursor.fetchall()

        if not timelines:
            print(f"No timelines found for sermon_id={sermon_id}")
            return

        for i in range(0, len(timelines), chunk_size):
            if i + chunk_size >= len(timelines):
                chunk_timelines = timelines[-chunk_size:]
            else:
                chunk_timelines = timelines[i : i + chunk_size]

            chunk_text = " ".join([t["text"] for t in chunk_timelines])
            start_at = chunk_timelines[0]["startAt"]
            end_at = chunk_timelines[-1]["endAt"]
            avg_confidence = sum([t["confidence"] for t in chunk_timelines]) / len(chunk_timelines)

            self.cursor.execute(
                """
                INSERT INTO sermon_chunk ("sermonId", "startAt", "endAt", text, "avgLogprob", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
                RETURNING id
                """,
                (sermon_id, start_at, end_at, chunk_text, avg_confidence),
            )

        self.conn.commit()
        print(f"Created chunks for sermon_id={sermon_id}")

    def start_embedding(self, sermon_id: Optional[int] = None):
        """청크에 대해 OpenAI 임베딩을 생성하고 저장합니다."""
        # 임베딩이 없는 청크 조회
        if sermon_id:
            self.cursor.execute(
                """
                SELECT sc.id, sc.text
                FROM sermon_chunk sc
                LEFT JOIN sermon_chunk_vector scv ON sc.id = scv."chunkId"
                WHERE sc."sermonId" = %s AND scv.id IS NULL
                """,
                (sermon_id,),
            )
        else:
            self.cursor.execute(
                """
                SELECT sc.id, sc.text
                FROM sermon_chunk sc
                LEFT JOIN sermon_chunk_vector scv ON sc.id = scv."chunkId"
                WHERE scv.id IS NULL
                """
            )

        chunks = self.cursor.fetchall()

        if not chunks:
            print("No chunks to embed")
            return

        # 배치 처리
        batch_size = 100
        for i in range(0, len(chunks), batch_size):
            batch_chunks = chunks[i : i + batch_size]
            texts = [chunk["text"] for chunk in batch_chunks]

            embeddings = self._generate_embeddings_batch(texts)

            for chunk, embedding in zip(batch_chunks, embeddings):
                embedding_str = f"[{','.join(map(str, embedding))}]"
                self.cursor.execute(
                    """
                    INSERT INTO sermon_chunk_vector ("chunkId", embedding, "createdAt")
                    VALUES (%s, %s::vector, NOW())
                    """,
                    (chunk["id"], embedding_str),
                )

            print(f"Embedded {min(i + batch_size, len(chunks))}/{len(chunks)} chunks")

        self.conn.commit()

    def query_embedding(self, question: str, top_k: int = 5, sermon_id: Optional[int] = None) -> List[dict]:
        """질문과 유사한 chunk를 검색합니다."""
        question_embedding = self._generate_embedding(question)
        embedding_str = f"[{','.join(map(str, question_embedding))}]"

        if sermon_id:
            self.cursor.execute(
                """
                SELECT
                    sc.id,
                    sc."sermonId",
                    sc."startAt",
                    sc."endAt",
                    sc.text,
                    scv.embedding <=> %s::vector AS distance
                FROM sermon_chunk_vector scv
                JOIN sermon_chunk sc ON scv."chunkId" = sc.id
                WHERE sc."sermonId" = %s
                ORDER BY distance
                LIMIT %s
                """,
                (embedding_str, sermon_id, top_k),
            )
        else:
            self.cursor.execute(
                """
                SELECT
                    sc.id,
                    sc."sermonId",
                    sc."startAt",
                    sc."endAt",
                    sc.text,
                    scv.embedding <=> %s::vector AS distance
                FROM sermon_chunk_vector scv
                JOIN sermon_chunk sc ON scv."chunkId" = sc.id
                ORDER BY distance
                LIMIT %s
                """,
                (embedding_str, top_k),
            )

        return self.cursor.fetchall()

    def get_chunks_by_sermon(self, sermon_id: int) -> List[dict]:
        """특정 설교의 청크를 조회합니다."""
        self.cursor.execute(
            """
            SELECT id, "startAt", "endAt", text, "avgLogprob", summary, topic, keywords, importance
            FROM sermon_chunk
            WHERE "sermonId" = %s
            ORDER BY "startAt"
            """,
            (sermon_id,),
        )
        return self.cursor.fetchall()

    def create_vector_index(self):
        """벡터 검색을 위한 HNSW 인덱스 생성"""
        self.cursor.execute(
            """
            CREATE INDEX IF NOT EXISTS sermon_chunk_vector_embedding_idx
            ON sermon_chunk_vector
            USING hnsw (embedding vector_cosine_ops)
            WITH (m = 16, ef_construction = 64);
            """
        )
        self.conn.commit()
        print("Created HNSW index for vector search")

    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()
