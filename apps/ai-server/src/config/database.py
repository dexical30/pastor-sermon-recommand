from src.config.config import get_settings
import psycopg2




class Database:
    def __init__(
        self,
        host: str = "localhost",
        port: int = 5432,
        database: str = "churchpastor",
        user: str = "churchpastor",
        password: str = "churchpastor",
    ):
        self.conn = psycopg2.connect(
            host=host,
            port=port,
            database=database,
            user=user,
            password=password,
        )
        self.cursor = self.conn.cursor()
        self._init_pgvector()

      
    def _init_pgvector(self):
        """pgvector 확장 활성화"""
        self.cursor.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        self.conn.commit()


    def close(self):
        """데이터베이스 연결을 닫습니다."""
        self.cursor.close()
        self.conn.close()