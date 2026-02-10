
from __future__ import annotations

from dataclasses import dataclass
from typing import List

from openai import OpenAI
from sqlalchemy import select

from .database import create_session_factory, session_scope
from .models import SermonChunk, SermonChunkVector


@dataclass
class ProcessOpenaiEmbeddingOptions:
    sermon_id: int
    openai_api_key: str
    embedding_model: str = "text-embedding-3-small"
    embedding_dimension: int = 1536


class ProcessOpenaiEmbedding:
    def __init__(self, options: ProcessOpenaiEmbeddingOptions):
        self.options = options
        self.session_factory = create_session_factory()
        self.client = OpenAI(api_key=self.options.openai_api_key)

    def process(self) -> int:
        chunks = self._get_chunks_without_embedding()
        if not chunks:
            return 0

        embeddings = self._generate_embeddings_batch([chunk.text_ for chunk in chunks])
        created = 0
        with session_scope(self.session_factory) as session:
            for chunk, embedding in zip(chunks, embeddings):
                # pgvector + SQLAlchemy 매핑을 그대로 활용하여,
                # Python 리스트를 바로 Vector 컬럼에 저장한다.
                vector = SermonChunkVector(
                    chunkId=chunk.id,
                    embedding=embedding,
                )
                session.add(vector)
                created += 1
        return created

    def _get_chunks_without_embedding(self) -> List[SermonChunk]:
        with session_scope(self.session_factory) as session:
            result = session.execute(
                select(SermonChunk)
                .outerjoin(SermonChunkVector, SermonChunk.id == SermonChunkVector.chunkId)
                .where(SermonChunk.sermonId == self.options.sermon_id)
                .where(SermonChunkVector.id.is_(None))
                .order_by(SermonChunk.startAt)
            )
            return list(result.scalars())

    def _generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        response = self.client.embeddings.create(
            model=self.options.embedding_model,
            input=texts,
            dimensions=self.options.embedding_dimension,
        )
        return [item.embedding for item in response.data]
