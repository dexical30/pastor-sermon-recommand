#!/bin/bash

# PostgreSQL 데이터베이스 덤프 스크립트
# churchpastor 데이터베이스를 SQL 덤프 파일로 생성합니다.
# Docker 컨테이너 내부의 pg_dump를 사용하여 버전 호환성 문제를 해결합니다.

set -e  # 오류 발생 시 스크립트 중단

# Docker 컨테이너 정보
CONTAINER_NAME="${CONTAINER_NAME:-churchpastor-postgres}"

# 데이터베이스 연결 정보
DB_NAME="${DB_NAME:-churchpastor}"
DB_USER="${DB_USER:-churchpastor}"
DB_PASSWORD="${DB_PASSWORD:-churchpastor}"

# 덤프 파일 저장 디렉토리
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DUMP_DIR="${SCRIPT_DIR}/dump"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DUMP_FILE="${DUMP_DIR}/churchpastor_${TIMESTAMP}.sql"

# 덤프 디렉토리 생성
mkdir -p "${DUMP_DIR}"

echo "📦 데이터베이스 덤프 시작..."
echo "   컨테이너: ${CONTAINER_NAME}"
echo "   데이터베이스: ${DB_NAME}"
echo "   덤프 파일: ${DUMP_FILE}"

# Docker 컨테이너가 실행 중인지 확인
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
  echo "❌ 오류: Docker 컨테이너 '${CONTAINER_NAME}'가 실행 중이 아닙니다."
  echo "   'yarn docker:dev' 또는 'docker compose -f apps/church-pastor/docker/docker-compose.dev.yml up -d'를 실행하세요."
  exit 1
fi

# Docker 컨테이너 내부에서 pg_dump 실행
# PGPASSWORD 환경 변수를 docker exec에 전달하여 비밀번호 입력 없이 사용
docker exec -e PGPASSWORD="${DB_PASSWORD}" "${CONTAINER_NAME}" \
  pg_dump \
  -U "${DB_USER}" \
  -d "${DB_NAME}" \
  --no-owner \
  --no-acl \
  --clean \
  --if-exists \
  --verbose \
  > "${DUMP_FILE}"

echo "   덤프 파일 생성 완료"

# 압축 (선택사항)
if command -v gzip &> /dev/null; then
  echo "🗜️  덤프 파일 압축 중..."
  gzip -f "${DUMP_FILE}"
  DUMP_FILE="${DUMP_FILE}.gz"
  echo "   압축 완료: ${DUMP_FILE}"
fi

# 파일 크기 확인
FILE_SIZE=$(du -h "${DUMP_FILE}" | cut -f1)
echo ""
echo "✅ 덤프 완료!"
echo "   파일: ${DUMP_FILE}"
echo "   크기: ${FILE_SIZE}"
