from __future__ import annotations

from dataclasses import dataclass
import datetime
import os

from sqlalchemy import delete, update

from .database import create_session_factory, session_scope
from .models import (
    Sermon,
    SermonChunk,
    SermonJob,
    SermonSummary,
    SermonTimeline,
)
from .process_chunk import ProcessChunk, ProcessChunkOptions
from .process_openai_embedding import ProcessOpenaiEmbedding, ProcessOpenaiEmbeddingOptions
from .process_openai_keyword import ProcessOpenaiKeyword, ProcessOpenaiKeywordOptions
from .process_openai_whisper import ProcessOpenaiWhisper, ProcessOpenaiWhisperOptions
from .process_ytdlp_download import ProcessYTDLPDownload, ProcessYTDLPOptions


@dataclass
class ProcessMainOptions:
    youtube_url: str
    job_id: str
    sermon_id: int
    whisper_model: str = "base"
    language: str = "ko"


_UNSET = object()


class ProcessMain:
    def __init__(self, options: ProcessMainOptions):
        self.options = options
        temp_path = os.getenv("TEMP_PATH", "./temp")
        self.audio_path = f"{temp_path}/{options.job_id}"
        self.session_factory = create_session_factory()

        self.process_download = ProcessYTDLPDownload(
            options=ProcessYTDLPOptions(
                download_path=self.audio_path,
                youtube_url=options.youtube_url,
            )
        )
        self.process_transcribe = ProcessOpenaiWhisper(
            options=ProcessOpenaiWhisperOptions(
                audio_path=f"{self.audio_path}.mp3",
                sermon_id=options.sermon_id,
                whisper_model=options.whisper_model,
                language=options.language,
            )
        )
        self.process_chunk = ProcessChunk(
            options=ProcessChunkOptions(
                sermon_id=options.sermon_id,
            )
        )
        self.openai_api_key = os.getenv("OPEN_API_KEY")
        self.process_embedding = (
            ProcessOpenaiEmbedding(
                options=ProcessOpenaiEmbeddingOptions(
                    sermon_id=options.sermon_id,
                    openai_api_key=self.openai_api_key,
                )
            )
            if self.openai_api_key
            else None
        )
        self.process_keyword = (
            ProcessOpenaiKeyword(
                options=ProcessOpenaiKeywordOptions(
                    sermon_id=options.sermon_id,
                    openai_api_key=self.openai_api_key,
                )
            )
            if self.openai_api_key
            else None
        )

    def process(self) -> None:
        """
        1) 유튜브 오디오 다운로드
        2) Whisper로 전사 후 sermon_timeline 저장
        3) timeline 기반 chunk 생성
        4) chunk 임베딩 저장
        """
        try:
            # 기존 동일 sermonId 데이터가 있는 경우 모두 정리
            # - sermon_chunk (→ sermon_chunk_vector 는 FK on delete CASCADE)
            # - sermon_summary
            # - sermon_timeline
            # - sermon.summary / sermon.all_text / sermon.keyward 컬럼
            self._reset_sermon_data()

            self._update_job(status="PROCESSING", step="DOWNLOADING", error=None)
            print("🎬 [1/4] 다운로드 시작")
            self.process_download.process()

            self._update_job(status="PROCESSING", step="TRANSCRIBING")
            print("📝 [2/4] Whisper 전사 + timeline 저장")
            self.process_transcribe.process()
            if self.process_keyword:
                print("🏷️ [2/4] 키워드 추출 + 저장")
                self.process_keyword.process()

            self._update_job(status="PROCESSING", step="CHUNKING")
            print("🧩 [3/4] Chunk 생성")
            self.process_chunk.process()

            self._update_job(status="PROCESSING", step="EMBEDDING")
            if self.process_embedding:
                print("🔎 [4/4] Embedding 생성")
                self.process_embedding.process()
            else:
                raise Exception("OPEN_API_KEY가 없습니다.")

            self._update_job(status="PROCESSING", step="SUMMARY")
            self._update_job(status="COMPLETED", step="SUMMARY")
        except Exception as exc:
            self._update_job(status="FAILED", error=str(exc))
            raise

    def _reset_sermon_data(self) -> None:
        """
        동일 sermonId 에 대해 job 을 다시 실행할 때,
        기존에 생성되어 있던 데이터들을 정리한다.

        - sermon_chunk (및 FK 로 연결된 sermon_chunk_vector)
        - sermon_summary
        - sermon_timeline
        - sermon.summary / sermon.all_text / sermon.keyward 컬럼
        """
        now = datetime.datetime.utcnow()
        sermon_id = self.options.sermon_id

        with session_scope(self.session_factory) as session:
            # sermon_chunk 삭제 (FK on delete CASCADE 로 sermon_chunk_vector 도 함께 삭제)
            session.execute(
                delete(SermonChunk).where(SermonChunk.sermonId == sermon_id)
            )

            # sermon_summary 삭제
            session.execute(
                delete(SermonSummary).where(SermonSummary.sermonId == sermon_id)
            )

            # sermon_timeline 삭제
            session.execute(
                delete(SermonTimeline).where(SermonTimeline.sermonId == sermon_id)
            )

            # Sermon 본문 요약/전문/키워드 초기화
            session.execute(
                update(Sermon)
                .where(Sermon.id == sermon_id)
                .values(summary=None, allText=None, keyward=None, updatedAt=now)
            )

    def _update_job(
        self,
        *,
        status: str | None = None,
        step: str | None = None,
        error: str | None | object = _UNSET,
    ) -> None:
        values: dict[str, object] = {"updatedAt": datetime.datetime.utcnow()}
        if status is not None:
            values["status"] = status
        if step is not None:
            values["step"] = step
        if error is not _UNSET:
            values["error"] = error
        with session_scope(self.session_factory) as session:
            session.execute(
                update(SermonJob)
                .where(SermonJob.jobId == self.options.job_id)
                .values(**values)
            )
