from dataclasses import dataclass

@dataclass
class Segment:
    # 시작 시간
    start: float
    # 종료 시간
    end: float

    # 텍스트
    text: str

    # 분석 시작 위치
    seek: float

    # 평균 로그 확률
    avg_logprob: float

    # 소리가 없을 확률
    no_speech_prob: float