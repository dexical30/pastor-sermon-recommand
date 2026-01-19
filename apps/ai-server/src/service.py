import json
from pathlib import Path
from src.downloader import Downloader
from src.whisper import Whisper
from src.store import Store
from src.resolver import Resolver


class YoutubeSampler:
    
    def __init__(self):
        # self.downloader = Downloader()
        self.whisper = Whisper()
        self.store = Store()
        # self.resolver = Resolver()
        pass

    def preprocess(self) -> str:
        pass

    def postprocess(self) -> str:
        self.store.close()
        pass

    def process(self, url: str) -> str:

        self.preprocess()
        

        print("whisper 결과 디코딩")
        self.whisper.decode()

        print("세그먼트 생성")
        segments = self.whisper.get_segments()

        print("세그먼트 저장")
        self.store.insert_segment(segments)
        print("청크 생성")
        self.store.start_chunking()
        print("청크 임베딩")
        self.store.start_embedding()
        
        print("완료")
        result = self.store.query_embedding("성공회")
        print([dict(row) for row in result])
        chunk_ids = [dict(row)['chunk_id'] for row in result]
        print(chunk_ids)
        print(self.store.get_chunks(chunk_ids))
        self.store.query_test()

        self.postprocess()
        pass