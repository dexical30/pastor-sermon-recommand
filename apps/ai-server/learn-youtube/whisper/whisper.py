from src.config import settings
from dataclasses import dataclass
from src.entity.segment import Segment
from typing import Optional
import json
from openai import OpenAI
import os
from dotenv import load_dotenv
from pathlib import Path
from pydub import AudioSegment
import whisper as local_whisper

load_dotenv()

# OpenAI API 파일 크기 제한 (25MB)
MAX_FILE_SIZE = 25 * 1024 * 1024
# 분할 단위 (10분 = 600,000ms)
CHUNK_DURATION_MS = 10 * 60 * 1000

@dataclass
class WhisperOptions:
    model: str = "base"  # 로컬 Whisper 모델명 (tiny, base, small, medium, large)
    language: str = "ko"
    verbose: bool = False
    fp16: bool = False
    file_path: str = "temp/whisper-result.json"
    decode_path: str = "temp/whisper-decode-result.json"

class Whisper:
    def __init__(self, options: Optional[dict] = None):
        if options is None:
            options = {}
        
        self.options = WhisperOptions(
            model=options.get('model', settings.whisper_model),
            language=options.get('language', settings.whisper_language),
            verbose=options.get('verbose', False),
            fp16=options.get('fp16', False),
            file_path=options.get('file_path', "temp/whisper-result.json"),
            decode_path=options.get('decode_path', "temp/whisper-decode-result.json"),
        )
        self._local_model = None
        self._openai_client = None

    def _get_local_model(self):
        """로컬 Whisper 모델을 로드합니다 (지연 로딩)."""
        if self._local_model is None:
            print(f"로컬 Whisper 모델 로딩: {self.options.model}")
            self._local_model = local_whisper.load_model(self.options.model)
        return self._local_model

    def _get_openai_client(self):
        """OpenAI 클라이언트를 반환합니다 (지연 로딩)."""
        if self._openai_client is None:
            self._openai_client = OpenAI(api_key=os.getenv("OPEN_API_KEY"))
        return self._openai_client

    def transcribe(self, audio_path: str, **kwargs) -> str:
        """로컬 Whisper를 사용하여 오디오 파일을 텍스트로 변환합니다.
        
        Args:
            audio_path: 변환할 오디오 파일 경로
            **kwargs: 추가 옵션
            
        Returns:
            변환된 텍스트
        """
        model = self._get_local_model()
        
        print(f"로컬 Whisper 처리 시작: {audio_path}")
        result = model.transcribe(
            audio_path,
            language=self.options.language,
            verbose=self.options.verbose,
            fp16=self.options.fp16,
        )
        
        # 결과를 JSON 파일로 저장
        result_dict = {
            "text": result["text"],
            "segments": result["segments"],
            "language": result.get("language", self.options.language),
        }
        
        with open(self.options.file_path, 'w', encoding='utf-8') as f:
            json.dump(result_dict, f, ensure_ascii=False, indent=2)
        
        print(f"로컬 Whisper 처리 완료")
        return result["text"]

    # ============================================================
    # OpenAI API 버전 (transcribe_openai)
    # ============================================================

    def _transcribe_openai_single(self, audio_path: str) -> dict:
        """OpenAI API로 단일 오디오 파일을 transcribe합니다."""
        client = self._get_openai_client()
        with open(audio_path, "rb") as audio_file:
            response = client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file,
                language=self.options.language,
                response_format="verbose_json",
            )
        return response.model_dump()

    def _split_audio(self, audio_path: str) -> list[str]:
        """큰 오디오 파일을 작은 조각으로 분할합니다."""
        audio = AudioSegment.from_mp3(audio_path)
        chunks = []
        temp_dir = Path(audio_path).parent / "chunks"
        temp_dir.mkdir(exist_ok=True)
        
        for i, start_ms in enumerate(range(0, len(audio), CHUNK_DURATION_MS)):
            end_ms = min(start_ms + CHUNK_DURATION_MS, len(audio))
            chunk = audio[start_ms:end_ms]
            chunk_path = temp_dir / f"chunk_{i:03d}.mp3"
            chunk.export(str(chunk_path), format="mp3")
            chunks.append(str(chunk_path))
            print(f"  분할 {i+1}: {start_ms/1000:.1f}s ~ {end_ms/1000:.1f}s")
        
        return chunks

    def _merge_results(self, results: list[dict], chunk_duration_ms: int) -> dict:
        """여러 transcription 결과를 하나로 병합합니다."""
        merged = {
            "text": "",
            "segments": [],
            "language": results[0].get("language", self.options.language) if results else self.options.language,
        }
        
        time_offset = 0.0
        segment_id = 0
        
        for result in results:
            merged["text"] += result.get("text", "") + " "
            
            for segment in result.get("segments", []):
                new_segment = segment.copy()
                new_segment["id"] = segment_id
                new_segment["start"] = segment["start"] + time_offset
                new_segment["end"] = segment["end"] + time_offset
                new_segment["seek"] = int(segment.get("seek", 0) + time_offset * 100)
                merged["segments"].append(new_segment)
                segment_id += 1
            
            time_offset += chunk_duration_ms / 1000.0
        
        merged["text"] = merged["text"].strip()
        return merged

    def transcribe_openai(self, audio_path: str, **kwargs) -> str:
        """OpenAI Whisper API를 사용하여 오디오 파일을 텍스트로 변환합니다.
        
        25MB 초과 파일은 자동으로 분할 처리됩니다.
        
        Args:
            audio_path: 변환할 오디오 파일 경로
            **kwargs: 추가 옵션
            
        Returns:
            변환된 텍스트
        """
        file_size = os.path.getsize(audio_path)
        
        if file_size <= MAX_FILE_SIZE:
            print(f"파일 크기: {file_size / 1024 / 1024:.1f}MB (직접 처리)")
            result_dict = self._transcribe_openai_single(audio_path)
        else:
            print(f"파일 크기: {file_size / 1024 / 1024:.1f}MB (분할 처리 필요)")
            chunk_paths = self._split_audio(audio_path)
            
            results = []
            for i, chunk_path in enumerate(chunk_paths):
                print(f"  처리 중: {i+1}/{len(chunk_paths)}")
                result = self._transcribe_openai_single(chunk_path)
                results.append(result)
            
            result_dict = self._merge_results(results, CHUNK_DURATION_MS)
            
            # 임시 청크 파일 정리
            for chunk_path in chunk_paths:
                try:
                    os.remove(chunk_path)
                except:
                    pass
        
        # 결과를 JSON 파일로 저장
        with open(self.options.file_path, 'w', encoding='utf-8') as f:
            json.dump(result_dict, f, ensure_ascii=False, indent=2)
        
        return result_dict.get("text", "")

    def decode(self):
        with open(self.options.file_path, 'r', encoding='utf-8') as f:
            file_text = f.read()
        if '\\u' in file_text:
            file_text = file_text.encode('latin-1').decode('unicode_escape')
        with open(self.options.decode_path, 'w', encoding='utf-8') as f:
            f.write(file_text)

    def get_segments(self) -> list[Segment]:
        with open(self.options.decode_path, 'r', encoding='utf-8') as f:
            file_text = f.read()
        whisper_data = json.loads(file_text)
        segments = []
        for segment in whisper_data['segments']:
            segments.append(Segment(
                start=segment['start'],
                end=segment['end'],
                text=segment['text'],
                seek=segment['seek'],
                avg_logprob=segment['avg_logprob'],
                no_speech_prob=segment['no_speech_prob']))
        return segments

