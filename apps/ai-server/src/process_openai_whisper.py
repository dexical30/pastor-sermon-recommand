from __future__ import annotations

from dataclasses import dataclass
import datetime
from typing import Iterable, List

import whisper

from .database import create_session_factory, session_scope
from sqlalchemy import update

from .models import Sermon, SermonTimeline


@dataclass
class ProcessOpenaiWhisperOptions:
    audio_path: str
    sermon_id: int
    whisper_model: str = "base"
    language: str = "ko"

class ProcessOpenaiWhisper:
    def __init__(self, options: ProcessOpenaiWhisperOptions):
        self.options = options
        self.session_factory = create_session_factory()

    def process(self) -> int:
        segments = self.transcribe()
        return self.store_timelines(segments)

    def _generate_initial_prompt(self) -> str:
        return f"이 음성은 교회 설교이며 시편, 창세기, 마태복음 같은 성경단어나 구절이 자주 등장합니다."

    def transcribe(self) -> List[dict]:
        model = whisper.load_model(self.options.whisper_model)
        result = model.transcribe(
            self.options.audio_path,
            language=self.options.language,
            verbose=False,  
            initial_prompt=self._generate_initial_prompt(),
        )
        return result.get("segments", [])

    def store_timelines(self, segments: Iterable[dict]) -> int:
        """
        timeline에 데이터를 저장합니다.
        """
        created_count = 0
        now = datetime.datetime.utcnow()
        merged_texts: list[str] = []
        with session_scope(self.session_factory) as session:
            for segment in segments:
                start_ms = int(segment.get("start", 0) * 1000)
                end_ms = int(segment.get("end", 0) * 1000)
                text = (segment.get("text") or "").strip()
                if not text:
                    continue
                merged_texts.append(text)
                timeline = SermonTimeline(
                    sermonId=self.options.sermon_id,
                    startAt=start_ms,
                    endAt=end_ms,
                    text_=text,
                    confidence=float(segment.get("avg_logprob", 0.0)),
                    createdAt=now,
                )
                session.add(timeline)
                created_count += 1

            all_text = " ".join(merged_texts).strip() or None
            session.execute(
                update(Sermon)
                .where(Sermon.id == self.options.sermon_id)
                .values(allText=all_text, updatedAt=now)
            )

        return created_count
