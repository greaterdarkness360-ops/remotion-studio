#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 3 ]; then
  echo "Usage: bash scripts/concat.sh <output.mp4> <clip1.mp4> <clip2.mp4> [clip3.mp4 ...]" >&2
  exit 1
fi

OUTPUT="$1"
shift

mkdir -p "$(dirname "$OUTPUT")"
LIST_FILE="$(mktemp)"
trap 'rm -f "$LIST_FILE"' EXIT

for clip in "$@"; do
  abs_path="$(realpath "$clip")"
  printf "file '%s'\n" "${abs_path//\'/\'\\\'\'}" >> "$LIST_FILE"
done

echo "Concatenating $# clips -> '${OUTPUT}'..."
ffmpeg -y -f concat -safe 0 -i "$LIST_FILE" -c copy "$OUTPUT"

ffprobe -v error \
  -show_entries format=duration,size \
  -show_entries stream=codec_name,width,height,r_frame_rate \
  -of default=noprint_wrappers=1 "$OUTPUT"
