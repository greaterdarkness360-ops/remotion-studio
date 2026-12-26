#!/usr/bin/env bash
set -euo pipefail

COMPOSITION="${1:-CinemaIntro}"
OUTPUT="${2:-out/${COMPOSITION}.mp4}"
shift $(( $# >= 2 ? 2 : $# )) || true

mkdir -p "$(dirname "$OUTPUT")"

EXTRA_ARGS=()
for bin in google-chrome chromium chromium-browser; do
  if command -v "$bin" >/dev/null 2>&1; then
    EXTRA_ARGS+=(--browser-executable="$(command -v "$bin")")
    break
  fi
done

echo "Rendering composition '${COMPOSITION}' -> '${OUTPUT}'..."
npx remotion render "$COMPOSITION" "$OUTPUT" "${EXTRA_ARGS[@]}" "$@"

if command -v ffprobe >/dev/null 2>&1; then
  echo "=== Output video metadata ==="
  ffprobe -v error \
    -show_entries format=duration,size \
    -show_entries stream=codec_name,width,height,r_frame_rate \
    -of default=noprint_wrappers=1 "$OUTPUT"
fi
