from __future__ import annotations

from dataclasses import dataclass
import datetime
import re

from openai import OpenAI
from sqlalchemy import select, update

from .database import create_session_factory, session_scope
from .models import Sermon


@dataclass
class ProcessOpenaiKeywordOptions:
    sermon_id: int
    openai_api_key: str
    keyword_model: str = "gpt-4o-mini"
    keyword_count: int = 12


class ProcessOpenaiKeyword:
    def __init__(self, options: ProcessOpenaiKeywordOptions):
        self.options = options
        self.session_factory = create_session_factory()
        self.client = OpenAI(api_key=self.options.openai_api_key)

    def process(self) -> str | None:
        all_text = self._get_sermon_all_text()
        if not all_text:
            return None

        keyward = self._extract_keyward(all_text)
        self._update_sermon_keyward(keyward)
        return keyward

    def _get_sermon_all_text(self) -> str | None:
        with session_scope(self.session_factory) as session:
            result = session.execute(
                select(Sermon.allText).where(Sermon.id == self.options.sermon_id)
            )
            return result.scalar_one_or_none()

    def _extract_keyward(self, all_text: str) -> str:
        response = self.client.chat.completions.create(
            model=self.options.keyword_model,
            temperature=0.2,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "너는 한국어 설교문에서 핵심 키워드를 추출하는 도우미다. "
                        "출력은 설명 없이 키워드만 쉼표로 구분해서 반환해라."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        f"다음 설교문에서 핵심 키워드 {self.options.keyword_count}개를 추출해줘.\n\n"
                        f"{all_text}"
                    ),
                },
            ],
        )
        content = (response.choices[0].message.content or "").strip()
        if not content:
            return ""

        tokens = re.split(r"[,;\n|]", content)
        normalized: list[str] = []
        seen: set[str] = set()

        for token in tokens:
            cleaned = re.sub(r"^\d+[\)\.\-\s]+", "", token.strip())
            cleaned = cleaned.strip(" .:-")
            if not cleaned:
                continue
            lower = cleaned.lower()
            if lower in seen:
                continue
            seen.add(lower)
            normalized.append(cleaned)

        return ", ".join(normalized[: self.options.keyword_count])

    def _update_sermon_keyward(self, keyward: str | None) -> None:
        with session_scope(self.session_factory) as session:
            session.execute(
                update(Sermon)
                .where(Sermon.id == self.options.sermon_id)
                .values(
                    keyward=keyward or None,
                    updatedAt=datetime.datetime.utcnow(),
                )
            )
