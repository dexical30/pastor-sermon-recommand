import json
from pathlib import Path
from src.downloader import Downloader
from src.whisper import Whisper
from src.store.openai_store import OpenAIStore
from src.resolver import Resolver


class YoutubeSampler:
    
    def __init__(self):
        # self.downloader = Downloader()
        self.whisper = Whisper()
        self.store = OpenAIStore()
        # self.resolver = Resolver()
        pass

    def preprocess(self) -> str:
        pass

    def postprocess(self) -> str:
        self.store.close()
        pass

    def process(self, url: str, sermon_id: int = 1) -> str:
        print("START PROCESS")
        self.preprocess()


        print("whisper 결과 디코딩")
        self.whisper.decode()

        print("세그먼트 생성")
        segments = self.whisper.get_segments()

        print("세그먼트 저장")
        self.store.insert_sermon_timelines(sermon_id, segments)
        print("청크 생성")
        self.store.start_chunking(sermon_id)
        print("청크 임베딩")
        self.store.start_embedding(sermon_id)

        print("완료")
        result = self.store.query_embedding("성공회", sermon_id=sermon_id)
        print([dict(row) for row in result])

        chunks = self.store.get_chunks_by_sermon(sermon_id)
        print(chunks)

        self.postprocess()
        pass