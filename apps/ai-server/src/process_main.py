from __future__ import annotations

from dataclasses import dataclass
import datetime
import os

from sqlalchemy import update

from .database import create_session_factory, session_scope
from .models import SermonJob
from .process_chunk import ProcessChunk, ProcessChunkOptions
from .process_openai_embedding import ProcessOpenaiEmbedding, ProcessOpenaiEmbeddingOptions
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
        self.audio_path = f"{temp_path}/{options.job_id}.mp3"
        self.session_factory = create_session_factory()

        self.process_download = ProcessYTDLPDownload(
            options=ProcessYTDLPOptions(
                download_path=self.audio_path,
                youtube_url=options.youtube_url,
            )
        )
        self.process_transcribe = ProcessOpenaiWhisper(
            options=ProcessOpenaiWhisperOptions(
                audio_path=self.audio_path,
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

    def process(self) -> None:
        """
        1) 유튜브 오디오 다운로드
        2) Whisper로 전사 후 sermon_timeline 저장
        3) timeline 기반 chunk 생성
        4) chunk 임베딩 저장
        """
        try:
            self._update_job(status="PROCESSING", step="DOWNLOADING", error=None)
            print("🎬 [1/4] 다운로드 시작")
            self.process_download.process()

            self._update_job(status="PROCESSING", step="TRANSCRIBING")
            print("📝 [2/4] Whisper 전사 + timeline 저장")
            self.process_transcribe.process()

            self._update_job(status="PROCESSING", step="CHUNKING")
            print("🧩 [3/4] Chunk 생성")
            self.process_chunk.process()

            self._update_job(status="PROCESSING", step="EMBEDDING")
            if self.process_embedding:
                print("🔎 [4/4] Embedding 생성")
                self.process_embedding.process()
            else:
                print("⚠️  OPEN_API_KEY가 없어 embedding 단계는 건너뜁니다.")

            self._update_job(status="PROCESSING", step="SUMMARY")
            self._update_job(status="COMPLETED", step="SUMMARY")
        except Exception as exc:
            self._update_job(status="FAILED", error=str(exc))
            raise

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
