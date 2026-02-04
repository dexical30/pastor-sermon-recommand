from dataclasses import dataclass
import psycopg2

@dataclass
class DatabaseOptions:
  host: str
  port: int
  user: str
  database: str
  password: str

class Database:
  def __init__(self, options: DatabaseOptions):
    self.options = options
    self.conn = psycopg2.connect(
      host=options.host or os.getenv("DATABASE_HOST"),
      port=options.port or os.getenv("DATABASE_PORT"),
      database=options.database or os.getenv("DATABASE_NAME"),
      user=options.user or os.getenv("DATABASE_USER"),
      password=options.password or os.getenv("DATABASE_PASSWORD"),
    )
    self.cursor = self.conn.cursor()

  def close(self):
    self.cursor.close()
    self.conn.close()

  def insert_chunk(self, chunk: Chunk):