
from __future__ import annotations

from dataclasses import dataclass
import datetime
import re
from typing import List

import tiktoken
from sqlalchemy import select

from .database import create_session_factory, session_scope
from .models import SermonChunk, SermonTimeline


@dataclass
class ProcessChunkOptions:
    sermon_id: int
    max_tokens: int = 300
    overlap_ratio: float = 0.2


class ProcessChunk:
    def __init__(self, options: ProcessChunkOptions):
        self.options = options
        self.session_factory = create_session_factory()
        self.encoding = tiktoken.get_encoding("cl100k_base")

    def process(self) -> int:
        timelines = self._get_timelines()
        if not timelines:
            return 0

        created_count = 0
        overlap_text = ""
        current_text = overlap_text
        current_timelines: List[SermonTimeline] = []
        now = datetime.datetime.utcnow()

        for timeline in timelines:
            test_text = f"{current_text} {timeline.text_}".strip() if current_text else timeline.text_
            if self._count_tokens(test_text) <= self.options.max_tokens:
                current_text = test_text
                current_timelines.append(timeline)
                continue

            created_count += self._store_chunk(current_timelines, current_text, now)
            overlap_text = self._get_overlap_text(current_text)
            current_text = overlap_text
            current_timelines = [timeline]

        if current_text and current_timelines:
            created_count += self._store_chunk(current_timelines, current_text, now)

        return created_count

    def _get_timelines(self) -> List[SermonTimeline]:
        with session_scope(self.session_factory) as session:
            result = session.execute(
                select(SermonTimeline).where(SermonTimeline.sermonId == self.options.sermon_id).order_by(SermonTimeline.startAt)
            )
            return list(result.scalars())

    def _store_chunk(self, timelines: List[SermonTimeline], text: str, now: datetime.datetime) -> int:
        if not timelines or not text:
            return 0
        sliced_text = self._slice_text_to_tokens(text, self.options.max_tokens)
        with session_scope(self.session_factory) as session:
            chunk = SermonChunk(
                sermonId=self.options.sermon_id,
                startAt=timelines[0].startAt,
                endAt=timelines[-1].endAt,
                text_=sliced_text,
                createdAt=now,
                updatedAt=now,
            )
            session.add(chunk)
        return 1

    def _count_tokens(self, text: str) -> int:
        return len(self.encoding.encode(text))

    def _slice_text_to_tokens(self, text: str, max_tokens: int) -> str:
        if self._count_tokens(text) <= max_tokens:
            return text
        sentences = re.split(r"([.!?。！？]\\s*)", text)
        combined = []
        for i in range(0, len(sentences) - 1, 2):
            combined.append(sentences[i] + sentences[i + 1])
        if len(sentences) % 2 == 1:
            combined.append(sentences[-1])
        result = ""
        for sentence in combined:
            candidate = f"{result}{sentence}" if result else sentence
            if self._count_tokens(candidate) <= max_tokens:
                result = candidate
            else:
                break
        if not result:
            for i in range(len(text), 0, -1):
                candidate = text[:i]
                if self._count_tokens(candidate) <= max_tokens:
                    result = candidate
                    break
        return result or text[:1]

    def _get_overlap_text(self, text: str) -> str:
        if not text:
            return ""
        target_tokens = int(self._count_tokens(text) * self.options.overlap_ratio)
        if target_tokens <= 0:
            return ""
        sentences = re.split(r"([.!?。！？]\\s*)", text)
        combined = []
        for i in range(0, len(sentences) - 1, 2):
            combined.append(sentences[i] + sentences[i + 1])
        if len(sentences) % 2 == 1:
            combined.append(sentences[-1])
        best_result = ""
        best_diff = float("inf")
        for i in range(len(combined)):
            candidate = "".join(combined[-(i + 1):])
            token_count = self._count_tokens(candidate)
            diff = abs(token_count - target_tokens)
            if token_count <= target_tokens * 1.1 and diff < best_diff:
                best_result = candidate
                best_diff = diff
        return best_result or text[-1:]
