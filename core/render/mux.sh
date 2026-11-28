#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -lt 3 ]; then echo "Usage: sh core/render/mux.sh <video.mp4> <mix.wav> <out.mp4> [fps=30] [grain=0]" >&2; exit 1; fi
VIDEO="$1"; AUDIO="$2"; OUT="$3"; FPS="${4:-30}"; GRAIN="${5:-0}"; TMP_OUT="${OUT}.tmp.mp4"
VF="fps=${FPS},format=yuv420p"
[ "${GRAIN}" != "0" ] && VF="${VF},noise=alls=${GRAIN}:allf=t+u"
STATS=$(ffmpeg -hide_banner -i "$AUDIO" -af "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json" -f null - 2>&1 | awk '/\{/,/\}/')
MEASURED_I=$(echo "$STATS" | grep '"input_i"' | sed -E 's/.*: "([^"]+)".*/\1/')
MEASURED_TP=$(echo "$STATS" | grep '"input_tp"' | sed -E 's/.*: "([^"]+)".*/\1/')
MEASURED_LRA=$(echo "$STATS" | grep '"input_lra"' | sed -E 's/.*: "([^"]+)".*/\1/')
MEASURED_THRESH=$(echo "$STATS" | grep '"input_thresh"' | sed -E 's/.*: "([^"]+)".*/\1/')
OFFSET=$(echo "$STATS" | grep '"target_offset"' | sed -E 's/.*: "([^"]+)".*/\1/')
ffmpeg -y -hide_banner -i "$VIDEO" -i "$AUDIO" -vf "$VF" \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=${MEASURED_I}:measured_TP=${MEASURED_TP}:measured_LRA=${MEASURED_LRA}:measured_thresh=${MEASURED_THRESH}:offset=${OFFSET}:linear=true:print_format=summary,alimiter=limit=-1dB:level=disabled" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -shortest "$TMP_OUT"
mv "$TMP_OUT" "$OUT"
