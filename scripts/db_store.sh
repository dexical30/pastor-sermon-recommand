#!/bin/bash

# 데이터베이스 덤프 파일을 데이터베이스에 복원하는 스크립트
# dump 디렉토리의 덤프 파일을 읽어서 데이터베이스에 복원합니다.

set -e  # 오류 발생 시 스크립트 중단

# Docker 컨테이너 정보
CONTAINER_NAME="${CONTAINER_NAME:-churchpastor-postgres}"

# 데이터베이스 연결 정보
DB_NAME="${DB_NAME:-churchpastor}"
DB_USER="${DB_USER:-churchpastor}"
DB_PASSWORD="${DB_PASSWORD:-churchpastor}"

# 스크립트 디렉토리
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DUMP_DIR="${SCRIPT_DIR}/dump"

# 덤프 파일 경로 (인자로 받거나 가장 최신 파일 사용)
if [ -n "$1" ]; then
  DUMP_FILE="$1"
  # 상대 경로인 경우 dump 디렉토리 기준으로 변환
  if [[ ! "$DUMP_FILE" =~ ^/ ]]; then
    DUMP_FILE="${DUMP_DIR}/${DUMP_FILE}"
  fi
else
  # 가장 최신 덤프 파일 찾기
  if [ -d "${DUMP_DIR}" ]; then
    DUMP_FILE=$(ls -t "${DUMP_DIR}"/*.sql* 2>/dev/null | head -n 1)
  fi
fi

# 덤프 파일 확인
if [ -z "${DUMP_FILE}" ] || [ ! -f "${DUMP_FILE}" ]; then
  echo "❌ 오류: 덤프 파일을 찾을 수 없습니다."
  echo ""
  echo "사용법:"
  echo "  $0 [덤프파일경로]"
  echo ""
  echo "예시:"
  echo "  $0                                    # 가장 최신 덤프 파일 사용"
  echo "  $0 churchpastor_20260124_181148.sql.gz  # 특정 덤프 파일 지정"
  echo ""
  echo "사용 가능한 덤프 파일:"
  if [ -d "${DUMP_DIR}" ]; then
    ls -lh "${DUMP_DIR}"/*.sql* 2>/dev/null | awk '{print "  " $9 " (" $5 ")"}' || echo "  (덤프 파일 없음)"
  else
    echo "  (dump 디렉토리 없음)"
  fi
  exit 1
fi

# Docker 컨테이너가 실행 중인지 확인
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
  echo "❌ 오류: Docker 컨테이너 '${CONTAINER_NAME}'가 실행 중이 아닙니다."
  echo "   'yarn docker:dev' 또는 'docker compose -f apps/church-pastor/docker/docker-compose.dev.yml up -d'를 실행하세요."
  exit 1
fi

echo "💾 데이터베이스 복원 시작..."
echo "   컨테이너: ${CONTAINER_NAME}"
echo "   데이터베이스: ${DB_NAME}"
echo "   덤프 파일: ${DUMP_FILE}"
echo ""

# 압축 해제 여부 확인 및 처리
TEMP_SQL_FILE=""
if [[ "${DUMP_FILE}" == *.gz ]]; then
  echo "🗜️  압축 해제 중..."
  TEMP_SQL_FILE=$(mktemp)
  gunzip -c "${DUMP_FILE}" > "${TEMP_SQL_FILE}"
  SQL_FILE="${TEMP_SQL_FILE}"
  echo "   압축 해제 완료"
else
  SQL_FILE="${DUMP_FILE}"
fi

# 경고 메시지
echo ""
echo "⚠️  경고: 이 작업은 기존 데이터베이스를 덮어씁니다!"
echo "   계속하시겠습니까? (y/N)"
read -r CONFIRM

if [[ ! "${CONFIRM}" =~ ^[Yy]$ ]]; then
  echo "❌ 복원이 취소되었습니다."
  [ -n "${TEMP_SQL_FILE}" ] && rm -f "${TEMP_SQL_FILE}"
  exit 0
fi

echo ""
echo "🔄 데이터베이스 복원 중..."

# Docker 컨테이너 내부에서 psql 실행하여 복원
# PGPASSWORD 환경 변수를 docker exec에 전달
if docker exec -i -e PGPASSWORD="${DB_PASSWORD}" "${CONTAINER_NAME}" \
  psql -U "${DB_USER}" -d "${DB_NAME}" < "${SQL_FILE}"; then
  echo ""
  echo "✅ 데이터베이스 복원 완료!"
else
  echo ""
  echo "❌ 데이터베이스 복원 중 오류가 발생했습니다."
  [ -n "${TEMP_SQL_FILE}" ] && rm -f "${TEMP_SQL_FILE}"
  exit 1
fi

# 임시 파일 정리
[ -n "${TEMP_SQL_FILE}" ] && rm -f "${TEMP_SQL_FILE}"
