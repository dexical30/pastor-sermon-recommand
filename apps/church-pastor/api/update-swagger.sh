#!/bin/bash
set -e

# 이 스크립트가 있는 디렉터리 (apps/church-pastor/api)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# 모노레포 루트
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"

cd "$ROOT"
yarn workspace @churchpastor/backend generate-swagger

cp "$ROOT/apps/church-pastor/backend/swagger.json" "$SCRIPT_DIR/swagger.json"
echo "Swagger 복사 완료: $SCRIPT_DIR/swagger.json"
