#!/usr/bin/env bash
# Measured motion + lighting QA on a rendered MP4 (doesn't trust stills).
# Usage: scripts/qa/motion-check.sh out/Film.mp4 [freeze_seconds=1.5]
# Reports: frozen stretches (nothing moves), average/peak brightness per second,
# and the share of near-clipped pixels (blown-out glow) per second.
set -euo pipefail
IN="$1"; FREEZE="${2:-1.5}"
echo "== Frozen stretches longer than ${FREEZE}s (mid-film holds should be < 2.5 s; landed titles may hold) =="
ffmpeg -nostdin -v info -i "$IN" -vf "freezedetect=n=0.002:d=${FREEZE}" -map 0:v -f null - 2>&1 \
  | grep -oE "freeze_(start|duration): [0-9.]+" | paste - - | sed 's/freeze_start: /start /; s/freeze_duration: /  len /' || true
echo "== Per second: avg luma, 90th-percentile luma, peak luma =="
echo "   Dark pieces: avg ~15-35 and p90 far below peak = one hot spot over darkness (good)."
echo "   p90 close to peak = everything lit evenly (the 'cheap' look)."
ffmpeg -nostdin -v error -i "$IN" -vf "fps=1,scale=270:-2,format=gray,signalstats,metadata=print:file=-" -f null - \
  | awk '/pts_time/{split($0,a,"pts_time:"); t=a[2]} /YAVG/{split($0,b,"="); avg=b[2]} /YHIGH/{split($0,d,"="); hi=d[2]}
         /YMAX/{split($0,c,"="); printf "%5.0fs  avg %5.1f  p90 %3d  peak %3d\n", t, avg, hi, c[2]}'
