#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT_DIR/dist"
OUT="$ROOT_DIR/dist/shoplens-chrome-v1.0.0.zip"
rm -f "$OUT"
(cd "$ROOT_DIR/extension" && zip -r "$OUT" . -x "*.DS_Store")
echo "Built: $OUT ($(du -h "$OUT" | cut -f1))"
