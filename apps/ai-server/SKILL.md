# AI Server (Python ML Pipeline)

## Service Description

AI Server is the Python ML service that ingests YouTube sermon videos and produces transcriptions, chunks, and embeddings for Church Pastor Mono. It fetches metadata, downloads audio, transcribes with Whisper, chunks text, generates embeddings (e.g. via OpenAI), and persists to the database. It is run as a batch pipeline (e.g. from `main.py` or scripts); the backend and clients consume the stored data via the API, not this service directly.

## Folder Architecture

```
src/
├── __init__.py
├── service.py              # YoutubeSampler: orchestrates download → whisper → store → resolver
├── config/                 # Configuration and clients
│   ├── config.py           # Settings (env: GOOGLE_API_KEY, WHISPER_MODEL, etc.)
│   ├── database.py         # DB connection
│   └── openai_client.py    # OpenAI client setup
├── downloader/             # YouTube audio download (e.g. yt-dlp)
│   └── downloader.py
├── entity/                 # Domain models
│   └── segment.py          # Speech segment (e.g. from Whisper)
├── preprocess/             # Metadata and preprocessing
│   ├── preprocess.py
│   └── youtube_metadata/   # YouTube metadata fetching
├── resolver/               # Post-processing, search/analysis using embeddings
│   └── resolver.py
├── store/                  # Persistence (DB, embeddings)
│   ├── store.py            # Base/store interface
│   └── openai_store.py     # OpenAI-backed store (chunks, embeddings)
└── whisper/                # Transcription
    └── whisper.py          # Whisper transcription wrapper
scripts/                    # One-off DB/embedding scripts
├── insert_chunk.py
├── insert_embedding.py
├── insert_sample_date.py
├── insert_summary.py
├── update_chunk_text.py
└── ...
```

## Tech Stack

- **Language**: Python 3
- **Transcription**: openai-whisper
- **Download**: yt-dlp
- **Embeddings / LLM**: OpenAI API, sentence-transformers
- **DB**: PostgreSQL (psycopg2-binary), SQLAlchemy; sqlite-vec for local vector experiments
- **YouTube**: google-api-python-client, google-auth
- **Config**: pydantic-settings, python-dotenv
- **Data/ML**: torch, transformers, scikit-learn, numpy, scipy
- **HTTP**: httpx, requests
