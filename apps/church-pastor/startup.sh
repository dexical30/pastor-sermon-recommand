#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"
AI_SERVER_DIR="${SCRIPT_DIR}/ai-server"
COMPOSE_FILE="${SCRIPT_DIR}/docker/docker-compose.dev.yml"

PIDS=()

cleanup() {
  local exit_code=$?
  trap - EXIT INT TERM

  echo ""
  echo "[startup] 개발환경 종료 중..."

  for pid in "${PIDS[@]:-}"; do
    if kill -0 "${pid}" >/dev/null 2>&1; then
      kill "${pid}" >/dev/null 2>&1 || true
    fi
  done

  wait "${PIDS[@]}" 2>/dev/null || true
  docker compose -f "${COMPOSE_FILE}" down >/dev/null 2>&1 || true

  exit "${exit_code}"
}

require_command() {
  local command_name="$1"
  if ! command -v "${command_name}" >/dev/null 2>&1; then
    echo "[startup] '${command_name}' 명령을 찾을 수 없습니다."
    exit 1
  fi
}

start_from_root() {
  local label="$1"
  shift

  (
    cd "${ROOT_DIR}"
    echo "[startup] ${label} 실행"
    "$@"
  ) &

  PIDS+=("$!")
}

start_ai_server() {
  local python_cmd="python3"

  if [ -x "${AI_SERVER_DIR}/venv/bin/python" ]; then
    python_cmd="${AI_SERVER_DIR}/venv/bin/python"
  else
    require_command "python3"
  fi

  (
    cd "${AI_SERVER_DIR}"
    echo "[startup] ai-server 실행"
    "${python_cmd}" main.py
  ) &

  PIDS+=("$!")
}

trap cleanup EXIT INT TERM

require_command "docker"
require_command "yarn"

if ! docker compose version >/dev/null 2>&1; then
  echo "[startup] 'docker compose'를 사용할 수 없습니다."
  exit 1
fi

if [ ! -f "${COMPOSE_FILE}" ]; then
  echo "[startup] docker compose 파일을 찾을 수 없습니다: ${COMPOSE_FILE}"
  exit 1
fi

if [ ! -d "${AI_SERVER_DIR}" ]; then
  echo "[startup] ai-server 디렉토리를 찾을 수 없습니다: ${AI_SERVER_DIR}"
  exit 1
fi

cd "${ROOT_DIR}"

echo "[startup] postgres/redis 실행"
docker compose -f "${COMPOSE_FILE}" up -d

start_from_root "backend(dev)" yarn workspace @churchpastor/backend dev
start_from_root "admin(dev)" yarn workspace @churchpastor/admin dev
start_from_root "app(start)" yarn workspace @churchpastor/app start --non-interactive
start_ai_server

echo "[startup] 모든 개발환경이 실행되었습니다. 종료하려면 Ctrl+C를 누르세요."

while true; do
  for pid in "${PIDS[@]}"; do
    if ! kill -0 "${pid}" >/dev/null 2>&1; then
      wait "${pid}" || true
      echo "[startup] 프로세스 하나가 종료되어 전체를 정리합니다."
      exit 1
    fi
  done

  sleep 1
done
