#!/usr/bin/env bash
set -e

# .env 로드
set -a
source .env
set +a

# 필수 환경변수 체크
: "${DATABASE_HOST:?DATABASE_HOST is required}"
: "${DATABASE_PORT:?DATABASE_PORT is required}"
: "${DATABASE_NAME:?DATABASE_NAME is required}"
: "${DATABASE_USER:?DATABASE_USER is required}"
: "${DATABASE_PASSWORD:?DATABASE_PASSWORD is required}"

# DATABASE_URL 생성
DATABASE_URL="postgresql://${DATABASE_USER}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT}/${DATABASE_NAME}"

echo "Generating models from database..."
echo "Host: ${DATABASE_HOST}"
echo "DB:   ${DATABASE_NAME}"

# sqlacodegen 실행
sqlacodegen \
  "$DATABASE_URL" \
  --schema public \
  --outfile ./src/models.py

echo "✅ models.py generated successfully"