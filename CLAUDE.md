# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Church Pastor Mono is a full-stack application for managing and searching sermon content using AI-powered semantic search. It consists of three apps in a Yarn Workspaces monorepo.

## Architecture

```
apps/
├── backend/     # NestJS API server (TypeScript)
├── app/         # React Native mobile app (Expo)
└── ai-server/   # Python ML service for sermon processing
packages/
├── typescript-config/  # Shared TS config
└── eslint-config/      # Shared ESLint rules
```

### Data Flow
1. **ai-server** downloads YouTube videos, transcribes with Whisper, chunks text, generates embeddings
2. **backend** stores sermon data in PostgreSQL with pgvector, provides semantic search API
3. **app** mobile client for searching and viewing sermon content

### Key Technologies
- **Database**: PostgreSQL 16 with pgvector extension (1536-dim vectors)
- **ORM**: Prisma with modular schema (`packages/prisma/prisma/models/*.prisma`)
- **Embeddings**: OpenAI `text-embedding-3-small` for backend search, Sentence Transformers for ai-server
- **Authentication**: JWT with Passport (local + JWT strategies)

## Commands

### Development Setup
```bash
yarn install                    # Install all workspace dependencies
yarn docker:dev                 # Start PostgreSQL + Redis containers
```

### Backend (NestJS)
```bash
yarn backend dev                # Run in watch mode (port 3000)
yarn backend build              # Compile TypeScript
yarn backend lint               # ESLint with auto-fix
yarn backend test               # Run Jest tests
yarn backend test:watch         # Run tests in watch mode
yarn backend test:e2e           # Run e2e tests
yarn backend prisma:migrate     # Run database migrations
yarn backend prisma:generate    # Generate Prisma client
yarn backend prisma:seed        # Seed database
```

### Mobile App (Expo)
```bash
yarn app start                  # Start Expo dev client
yarn app android                # Run on Android
yarn app ios                    # Run on iOS
yarn app web                    # Run web version
yarn app lint                   # ESLint check
yarn app storybook              # Run Storybook for component development
```

### AI Server (Python)
```bash
cd apps/ai-server
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python main.py                  # Process YouTube sermon (edit URL in main.py)
```

## Database Schema

Core models in `packages/prisma/prisma/models/`:
- **Sermon**: Main sermon entity linked to Pastor
- **SermonMedia**: YouTube video metadata
- **SermonTimeline**: Whisper-generated speech segments with timestamps
- **SermonChunk**: Text chunks with metadata (summary, topic, keywords, importance)
- **SermonChunkVector**: pgvector embeddings for semantic search

Vector search uses cosine distance (`<=>` operator) on 1536-dimensional embeddings.

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://churchpastor:churchpastor@localhost:5432/churchpastor
SERVER_PORT=3000
SERVER_JWT_SECRET=<secret>
SERVER_OPENAI_API_KEY=<key>
SERVER_GEMINI_API_KEY=<key>
DATABASE_REDIS_HOST=localhost
DATABASE_REDIS_PORT=6379
```

### AI Server (.env)
```
GOOGLE_API_KEY=<youtube-api-key>
WHISPER_MODEL=base  # base, small, medium, large
```

## API

Backend API prefix: `/api/v1`
Swagger docs available at `/api/v1/docs` when running.
