# SQLite 기반 음성·텍스트 벡터 검색 데이터베이스 구조

이 문서는 제공된 Python 코드(Store 클래스)를 기준으로, **음성 인식 결과 → 의미 단위 묶음 → 벡터 검색(RAG)** 파이프라인을 구성하는 데이터베이스 구조를 설명합니다.

---

## 1. 전체 구조 개요

이 데이터베이스는 총 **3개의 테이블**로 구성되어 있으며, 각 테이블은 명확한 역할 분리를 가집니다.

```
segments        →  chunks        →  chunk_vectors
(원본 STT)        (의미 단위)        (벡터 인덱스)
```

* `segments` : 음성 인식(STT)의 최소 단위 결과
* `chunks` : 여러 segment를 묶은 의미 단위
* `chunk_vectors` : chunk 텍스트의 임베딩을 저장하는 벡터 검색 테이블

이 구조는 **RAG(Retrieval-Augmented Generation)** 또는 **영상/음성 기반 검색 시스템**에 적합합니다.

---

## 2. segments 테이블

### 목적

* Whisper 등 STT 엔진이 생성한 **가장 원자적인 결과**를 저장
* 시간 기반 정보(start/end)를 유지하여 영상 seek, 구간 재생 등에 활용
* 직접 검색 대상이 아니라 **chunk 생성의 입력 데이터**

### 테이블 정의

```sql
CREATE TABLE segments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    start REAL NOT NULL,
    end REAL NOT NULL,
    text TEXT,
    seek REAL NOT NULL,
    avg_logprob REAL NOT NULL,
    no_speech_prob REAL NOT NULL
);
```

### 컬럼 설명

| 컬럼명            | 타입      | 설명                |
| -------------- | ------- | ----------------- |
| id             | INTEGER | segment 고유 ID     |
| start          | REAL    | 음성 시작 시간 (초)      |
| end            | REAL    | 음성 종료 시간 (초)      |
| text           | TEXT    | 인식된 텍스트           |
| seek           | REAL    | STT 내부 seek 값     |
| avg_logprob    | REAL    | 평균 로그 확률 (인식 신뢰도) |
| no_speech_prob | REAL    | 무음일 확률            |

### 특징

* 데이터 양이 많음
* 매우 세밀한 단위
* 검색/요약에는 직접 사용하지 않음

---

## 3. chunks 테이블

### 목적

* 여러 segment를 묶어 **의미적으로 적당한 크기의 텍스트 단위**를 생성
* LLM 입력, 요약, 주제 분류, 벡터 검색의 기준 단위
* 시간 정보를 유지하여 검색 결과를 다시 영상/음성으로 연결 가능

### 테이블 정의

```sql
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
```

### 컬럼 설명

| 컬럼명             | 타입      | 설명                 |
| --------------- | ------- | ------------------ |
| id              | INTEGER | chunk 고유 ID        |
| start           | REAL    | 첫 segment의 시작 시간   |
| end             | REAL    | 마지막 segment의 종료 시간 |
| text            | TEXT    | 합쳐진 텍스트            |
| avg_logprob     | REAL    | segment 평균 신뢰도     |
| no_speech_ratio | REAL    | 평균 무음 비율           |
| summary         | TEXT    | (확장) 요약 결과         |
| topic           | TEXT    | (확장) 주제 분류         |
| keywords        | TEXT    | (확장) 핵심 키워드        |
| importance      | REAL    | (확장) 중요도 점수        |

### 특징

* 실제 검색 및 LLM 처리의 핵심 테이블
* 향후 AI 후처리 결과를 저장하기 위한 컬럼을 미리 포함
* segment 대비 훨씬 적은 row 수

---

## 4. chunk_vectors 테이블 (벡터 인덱스)

### 목적

* chunk 텍스트의 임베딩을 저장하여 **유사도 검색** 수행
* sqlite-vec 확장을 사용한 **VIRTUAL TABLE**
* 일반 SQL 인덱스가 아닌 벡터 검색 전용 구조

### 테이블 정의

```sql
CREATE VIRTUAL TABLE chunk_vectors
USING vec0(
    embedding FLOAT[384],
    chunk_id INTEGER
);
```

### 컬럼 설명

| 컬럼명       | 타입         | 설명                    |
| --------- | ---------- | --------------------- |
| embedding | FLOAT[384] | chunk 텍스트 임베딩 벡터      |
| chunk_id  | INTEGER    | chunks.id 참조 (논리적 FK) |

### 특징

* `embedding MATCH ?` 문법으로 벡터 검색
* 결과는 `(chunk_id, distance)` 형태
* 이후 `chunks` 테이블을 조회하여 실제 텍스트/시간 정보 사용

---

## 5. 테이블 간 관계 정리

```
segments
   │ (N개 묶음)
   ▼
chunks
   │ (1:1)
   ▼
chunk_vectors
```

* `segments` → `chunks` : 코드 로직으로 묶음 (DB FK 없음)
* `chunks` → `chunk_vectors` : `chunk_id`로 연결
* 물리적 FK 제약은 없지만 **논리적 관계는 명확**

---

## 6. 설계 장점 요약

* 역할 분리가 명확함 (원본 / 의미 단위 / 검색 인덱스)
* SQLite 단일 파일로 RAG 파이프라인 구성 가능
* 임베딩 재생성 없이 chunk 재활용 가능
* 시간 정보 유지로 멀티미디어 연계 용이

---

## 7. 확장 아이디어

* `chunks`에 speaker, emotion, language 컬럼 추가
* `chunk_vectors`를 다중 임베딩 모델로 분리
* 영상 ID / 설교 ID 등 상위 엔티티 테이블 추가
* 중요도 기반 가중 검색

---

이 구조는 **개인 프로젝트부터 소규모 서비스, 온디바이스 RAG**까지 확장 가능한 안정적인 설계입니다.
