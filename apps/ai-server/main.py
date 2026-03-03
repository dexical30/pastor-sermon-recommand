# worker.py
import redis
import json
import time
import traceback
import os

from dotenv import load_dotenv
from src.process_main import ProcessMain, ProcessMainOptions

# .env 파일 로드 (현재 디렉터리 기준)
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
QUEUE_NAME = "rq:queue:sermon-embed"

def process_job(payload: dict):
    """
    여기서 GPU 작업을 수행하세요
    """
    job_id = payload["jobId"]
    sermon_id = payload["sermonId"]
    youtube_url = payload["youtubeUrl"]

    print(f"[START] jobId={job_id}, sermonId={sermon_id}")


    process_main = ProcessMain(
        options=ProcessMainOptions(
            job_id=job_id,
            sermon_id=sermon_id,
            youtube_url=youtube_url,
        )
    )
    process_main.process()
    
    
    # -------------------------------
    # TODO: 실제 GPU 작업 위치
    # -------------------------------
    # 1. 유튜브 다운로드
    # 2. Whisper 실행
    # 3. Chunking
    # 4. Embedding
    time.sleep(3)  # GPU 작업 흉내
    # -------------------------------

    print(f"[DONE] jobId={job_id}")

def main():
    r = redis.Redis(
        host=REDIS_HOST,
        port=REDIS_PORT,
        decode_responses=True,
    )

    print("🚀 Python worker started. Waiting for jobs...")

    while True:
        try:
            # BLPOP → FIFO (NestJS에서 RPUSH 했다는 전제)
            _, raw = r.blpop(QUEUE_NAME)
            payload = json.loads(raw)

            process_job(payload)

        except Exception as e:
            print("❌ Job failed")
            traceback.print_exc()
            # 워커는 죽지 않고 다음 job을 계속 받음
            time.sleep(1)

if __name__ == "__main__":
    main()
