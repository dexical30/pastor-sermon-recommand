from dataclasses import dataclass
from src.config import Database, OpenAIClient
from typing import Optional

@dataclass
class ResolverOptions:
    pass

class Resolver:
    def __init__(self, options: Optional[dict] = None):
        if options is None:
            options = {}
        self.options = ResolverOptions(
            **options
        )
        pass

    

    def save_summary(self, sermon_id: int):


        database = Database()
        openai_client = OpenAIClient()

        startAt = 0
        endAt = 5 * 60 * 1000

        summeries = []

        while True:
          # sermon_timeline에서 5분 단위로 추출
          chunks = database.cursor.execute(
            """
            SELECT text FROM sermon_timeline WHERE "sermonId" = %s AND "startAt" >= %s AND "endAt" <= %s
            ORDER BY "startAt"
            """,
            (sermon_id, startAt, endAt),
          )

          chunks = database.cursor.fetchall()

          if len(chunks) == 0:
            break

          print(f"chunks: {len(chunks)}, startAt: {startAt}, endAt: {endAt}")
          chunk_text = ' '.join([chunk[0] for chunk in chunks])

          response = openai_client.client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
              {"role": "system", "content": "당신은 설교 내용을 바탕으로 요약하는 도우미입니다."},
              {"role": "user", "content": f"다음 설교 내용을 참고하여 3줄로 요약해주세요.\n\n{chunk_text}"},
            ],
            temperature=0.7,
            max_tokens=1000,
          )

          summary = response.choices[0].message.content or ""
          summeries.append(summary)

          print(f"summary: {summary}")

          database.cursor.execute(
            """
            INSERT INTO sermon_summary ("sermonId", "summary", "startAt", "endAt", "summaryType")
            VALUES (%s, %s, %s, %s, %s)
            """,
            (sermon_id, summary, startAt, endAt, "CHUNK"),
          )
          
          startAt = endAt
          endAt = startAt + 5 * 60 * 1000

        # summary 전체를 요약

        summary = ' '.join(summeries)

        response = openai_client.client.chat.completions.create(
          model="gpt-4o-mini",
          messages=[
            {"role": "system", "content": "당신은 설교 내용을 바탕으로 요약하는 도우미입니다."},
            {"role": "user", "content": f"다음 설교 내용을 참고하여 요약해주세요.\n\n{summary}"},
          ],
          temperature=0.7,
          max_tokens=1000,
        )

        summary = response.choices[0].message.content or ""
        print(f"summary: {summary}")

        database.cursor.execute(
          """
          INSERT INTO sermon_summary ("sermonId", "summary", "startAt", "endAt", "summaryType")
          VALUES (%s, %s, %s, %s, %s)
          """,
          (sermon_id, summary, 0, endAt, "SERMON"),
        )




        database.conn.commit()
        database.close()
        pass