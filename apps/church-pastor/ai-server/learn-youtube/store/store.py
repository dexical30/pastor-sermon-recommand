import sqlite3
import sqlite_vec
import json
from pathlib import Path
from src.entity.segment import Segment
from typing import List
from sentence_transformers import SentenceTransformer


class Store:
    def __init__(self, db_path: str = 'temp/store.db'):
        self.db_path = db_path
        # temp 디렉토리 생성
        db_path_obj = Path(self.db_path)
        db_path_obj.parent.mkdir(parents=True, exist_ok=True)
        
        # 기존 파일이 있으면 삭제
        if db_path_obj.exists():
            db_path_obj.unlink()
        
        # SQLite 데이터베이스 연결
        self.conn = sqlite3.connect(self.db_path)
        self.conn.enable_load_extension(True)

        vec_path = Path(sqlite_vec.__file__).parent / "vec0"
        self.conn.load_extension(str(vec_path))

        self.conn.row_factory = sqlite3.Row
        self.cursor = self.conn.cursor()
        
        self._create_table()
    
    def _create_table(self):
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS segments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                start REAL NOT NULL,
                end REAL NOT NULL,
                text TEXT,
                seek REAL NOT NULL,
                avg_logprob REAL NOT NULL,
                no_speech_prob REAL NOT NULL
            )
        ''')

        self.cursor.execute('''
            CREATE VIRTUAL TABLE IF NOT EXISTS chunk_vectors
                USING vec0(
                embedding FLOAT[384],
                chunk_id INTEGER
            );
        ''')

        self.cursor.execute('''
            CREATE TABLE chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                start REAL NOT NULL,
                end REAL NOT NULL,
                text TEXT NOT NULL,
                avg_logprob REAL,
                no_speech_ratio REAL,
                summary TEXT,
                topic TEXT,
                keywords TEXT,
                importance REAL
            );
        ''')
        
        self.conn.commit()



    
    def insert_segment(self, data: List[Segment]):
        """Segment 리스트를 데이터베이스에 저장합니다."""
        for segment in data:
            self.cursor.execute('''
                INSERT INTO segments (start, end, text, seek, avg_logprob, no_speech_prob)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                segment.start,
                segment.end,
                segment.text,
                segment.seek,
                segment.avg_logprob,
                segment.no_speech_prob
            ))
        self.conn.commit()

    def _row_to_segment(self, row: sqlite3.Row) -> Segment:
        """sqlite3.Row를 Segment 객체로 변환합니다."""
        return Segment(
            start=row['start'],
            end=row['end'],
            text=row['text'],
            seek=row['seek'],
            avg_logprob=row['avg_logprob'],
            no_speech_prob=row['no_speech_prob']
        )

    def query_segment(self, start: float, end: float) -> List[Segment]:
        self.cursor.execute('''
            SELECT * FROM segments WHERE start >= ? AND end <= ?
        ''', (start, end))
        rows = self.cursor.fetchall()
        return [self._row_to_segment(row) for row in rows]

    def query_segments_all(self) -> List[Segment]:
        """모든 segments를 Segment 객체 리스트로 반환합니다."""
        self.cursor.execute('''
            SELECT * FROM segments
        ''')
        rows = self.cursor.fetchall()
        return [self._row_to_segment(row) for row in rows]

    def query_chunks_all(self) -> List[dict]:
        """모든 chunks를 dict 리스트로 반환합니다."""
        self.cursor.execute('''
            SELECT * FROM chunks
        ''')
        rows = self.cursor.fetchall()
        return [dict(row) for row in rows]


    def start_chunking(self, chunk_size: int = 30):
        segments = self.query_segments_all()

        for i in range(0, len(segments), chunk_size):
            # chunk_size 만큼의 세그먼트를 추출, 마지막에 30개가 아닌경우 뒤에서부터 30개 추출
            if i + chunk_size >= len(segments):
                chunk_segments = segments[-chunk_size:]
            else:
                chunk_segments = segments[i:i+chunk_size]
            
            chunk_text = ' '.join([segment.text for segment in chunk_segments])


            start = chunk_segments[0].start
            end = chunk_segments[-1].end
            avg_logprob = sum([segment.avg_logprob for segment in chunk_segments]) / len(chunk_segments)
            no_speech_ratio = sum([segment.no_speech_prob for segment in chunk_segments]) / len(chunk_segments)

            self.cursor.execute('''
                INSERT INTO chunks (start, end, text, avg_logprob, no_speech_ratio)
                VALUES (?, ?, ?, ?, ?)
            ''', (start, end, chunk_text, avg_logprob, no_speech_ratio))

        self.conn.commit()

    def query_embedding(self, question: str, top_k: int = 5) -> list:
        """질문과 유사한 chunk를 검색합니다."""
        model = SentenceTransformer(
            "paraphrase-multilingual-MiniLM-L12-v2"  # 384차원
        )
        question_embedding = model.encode(question).tolist()
        # MATCH 쿼리로 유사도 검색
        self.cursor.execute('''
            SELECT chunk_id, distance
            FROM chunk_vectors
            WHERE embedding MATCH ?
            ORDER BY distance
            LIMIT ?
        ''', (json.dumps(question_embedding), top_k))
        return self.cursor.fetchall()
    
    def start_embedding(self):
        model = SentenceTransformer(
            "paraphrase-multilingual-MiniLM-L12-v2"  # 384차원
        )
        chunks = self.query_chunks_all()
        for chunk in chunks:
            chunk_text = chunk['text']
            chunk_embedding = model.encode(chunk_text).tolist()
            # list[float]를 JSON 문자열로 변환하여 INSERT
            self.cursor.execute('''
                INSERT INTO chunk_vectors (embedding, chunk_id)
                VALUES (?, ?)
            ''', (json.dumps(chunk_embedding), chunk['id']))
        self.conn.commit()

    def get_chunks(self, chunk_ids: list[int]) -> List[dict]:
        """chunk_ids에 해당하는 chunks를 조회합니다."""
        if not chunk_ids:
            return []
        # 동적으로 플레이스홀더 생성: (?, ?, ?, ...)
        placeholders = ','.join(['?' for _ in chunk_ids])
        self.cursor.execute(f'''
            SELECT * FROM chunks WHERE id IN ({placeholders})
        ''', chunk_ids)
        rows = self.cursor.fetchall()
        return [dict(row) for row in rows]

    def query_test(self):
        
        self.cursor.execute("SELECT COUNT(*) FROM chunk_vectors")
        print("vec rows:", self.cursor.fetchone()[0])
        

        
    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.conn.close()

