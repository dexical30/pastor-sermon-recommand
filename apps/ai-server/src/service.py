import json
from pathlib import Path
from src.downloader import Downloader
from src.whisper import Whisper
from src.store.openai_store import OpenAIStore
from src.resolver import Resolver


class YoutubeSampler:
    
    def __init__(self):
        self.downloader = Downloader()
        self.whisper = Whisper()
        self.store = OpenAIStore()
        self.resolver = Resolver()
        pass

    def preprocess(self) -> str:
        pass

    def postprocess(self) -> str:
        self.store.close()
        pass

    def process(self, url: str, sermon_id: int = 1) -> str:
        print("START PROCESS")

        

        self.preprocess()

        # print("다운로드 시작")
        # # 이미 다운로드된 파일이 있으면 건너뛰기
        # download_path = self.downloader.settings.download_path
        # if not Path(download_path).exists():
        #   download_result = self.downloader.download(url)
        #   download_path = download_result.file_path
        # else:
        #   print("다운로드된 파일이 이미 존재합니다.")
        # print("다운로드 완료")

        # print("whisper 시작")
        # if not Path(self.whisper.options.file_path).exists():
        #   self.whisper.transcribe(download_path)
        # else:
        #   print("whisper 결과 파일이 이미 존재합니다.")
        # print("whisper 완료")

        # print("whisper 결과 디코딩")
        # self.whisper.decode()

        # print("세그먼트 생성")
        # segments = self.whisper.get_segments()

        # print("세그먼트 저장")
        # self.store.insert_sermon_timelines(sermon_id, segments)
        # print("청크 생성")
        # self.store.start_chunking(sermon_id)
        # print("청크 임베딩")
        # self.store.start_embedding(sermon_id)

        # self.resolver.save_summary(sermon_id)

        print("완료")

        self.postprocess()
        pass