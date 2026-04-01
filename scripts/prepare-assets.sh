#!/bin/bash
set -euo pipefail

INPUT="${1:-assets/bad-apple-source.mp4}"
OUTDIR="public/assets"

if [ ! -f "$INPUT" ]; then
  echo "Error: Source video not found at $INPUT"
  echo "Usage: bash scripts/prepare-assets.sh [path-to-bad-apple.mp4]"
  exit 1
fi

mkdir -p "$OUTDIR"

echo "Extracting audio..."
ffmpeg -y -i "$INPUT" \
  -vn -acodec libmp3lame -q:a 2 \
  "$OUTDIR/bad-apple-audio.mp3"

echo "Creating matte video (160x120 B&W)..."
ffmpeg -y -i "$INPUT" \
  -vf "scale=160:120,format=gray,geq=lum='if(lt(lum(X,Y),128),0,255)',format=yuv420p" \
  -c:v libx264 -preset fast -crf 18 -an \
  "$OUTDIR/bad-apple-matte.mp4"

echo "Done! Assets written to $OUTDIR/"
echo "  - bad-apple-audio.mp3"
echo "  - bad-apple-matte.mp4"
