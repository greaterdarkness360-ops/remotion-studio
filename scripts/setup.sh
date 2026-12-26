#!/usr/bin/env bash
set -euo pipefail

echo "=== Checking Node.js ==="
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install Node.js 20+ before continuing." >&2
  exit 1
fi
node -v
npm -v

echo "=== Checking FFmpeg ==="
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1 && command -v sudo >/dev/null 2>&1; then
    echo "Installing ffmpeg via apt-get..."
    sudo apt-get update -qq
    sudo apt-get install -y -qq ffmpeg
  else
    echo "FFmpeg is missing. Please install ffmpeg and ffprobe manually." >&2
    exit 1
  fi
fi
ffmpeg -version | head -n 1
ffprobe -version | head -n 1

echo "=== Installing npm dependencies ==="
npm install

echo "=== Detecting browser executable ==="
for bin in google-chrome chromium chromium-browser; do
  if command -v "$bin" >/dev/null 2>&1; then
    echo "Found browser: $(command -v "$bin")"
    break
  fi
done

echo "=== Setup complete ==="
