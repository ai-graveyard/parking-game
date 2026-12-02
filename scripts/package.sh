#!/usr/bin/env sh

set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
RELEASE_VERSION=$(tr -d '[:space:]' < "$PROJECT_DIR/VERSION")
OUTPUT_DIR="$PROJECT_DIR/dist"
ARCHIVE_NAME="parking-game-v$RELEASE_VERSION.zip"
ARCHIVE_PATH="$OUTPUT_DIR/$ARCHIVE_NAME"

node "$PROJECT_DIR/scripts/validate.mjs"
mkdir -p "$OUTPUT_DIR"
BUILD_DIR=$(mktemp -d "$OUTPUT_DIR/.parking-package.XXXXXXXX")
trap 'rm -rf "$BUILD_DIR"' EXIT
trap 'exit 1' HUP INT TERM
CANDIDATE="$BUILD_DIR/$ARCHIVE_NAME"

node "$PROJECT_DIR/scripts/stage-package.mjs" "$BUILD_DIR/runtime"
node "$PROJECT_DIR/scripts/validate.mjs" "$BUILD_DIR/runtime"

(
  cd "$BUILD_DIR/runtime"
  zip -9 -q -X -r "$CANDIDATE" .
)

unzip -tq "$CANDIDATE"
ARCHIVE_BYTES=$(wc -c < "$CANDIDATE" | tr -d '[:space:]')
if [ "$ARCHIVE_BYTES" -gt 10485760 ]; then
  printf '产物超过 10MB：%s bytes\n' "$ARCHIVE_BYTES" >&2
  exit 1
fi

unzip -q "$CANDIDATE" -d "$BUILD_DIR/extracted"
diff -qr "$BUILD_DIR/runtime" "$BUILD_DIR/extracted"
mv -f "$CANDIDATE" "$ARCHIVE_PATH"

printf '产物：%s\n' "$ARCHIVE_PATH"
printf '大小：%s bytes\n' "$ARCHIVE_BYTES"
shasum -a 256 "$ARCHIVE_PATH"
