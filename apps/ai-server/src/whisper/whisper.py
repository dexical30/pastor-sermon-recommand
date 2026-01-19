from src.config import settings
from dataclasses import dataclass
from src.entity.segment import Segment
import json

@dataclass
class WhisperOptions:
    model: str = "base"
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
        pass

    def transcribe(self, audio_path: str, **kwargs) -> str:
        pass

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

