#!/usr/bin/env bash
# Mixkit licences allow use in videos but not redistribution of the files themselves,
# so the music and Mixkit SFX are downloaded here at build time and git-ignored.
set -euo pipefail
cd "$(dirname "$0")/../.."
get() { [ -s "$2" ] || { echo "fetch $2"; curl -sSfL -o "$2" "$1"; }; }
mkdir -p public/audio public/sfx
get https://assets.mixkit.co/music/168/168.mp3 public/audio/night-sky.mp3
get https://assets.mixkit.co/music/993/993.mp3 public/audio/finding-myself.mp3
get https://assets.mixkit.co/music/1077/1077.mp3 public/audio/sounds-good.mp3
get https://assets.mixkit.co/music/282/282.mp3 public/audio/sweet-september.mp3
get https://assets.mixkit.co/music/167/167.mp3 public/audio/brainiac.mp3
get https://assets.mixkit.co/music/679/679.mp3 public/audio/epical-drums-04.mp3
get https://assets.mixkit.co/music/623/623.mp3 public/audio/deep-urban.mp3
# each row: | `name.mp3` | licence | [description · ]https://url |
grep -E '^\| `[a-z0-9-]+\.mp3` \|' public/sfx/ATTRIBUTION.md | while IFS= read -r row; do
  f=$(echo "$row" | grep -oE '`[a-z0-9-]+\.mp3`' | head -1 | tr -d '`')
  url=$(echo "$row" | grep -oE 'https://[^ |]+' | head -1)
  [ -n "$url" ] && get "$url" "public/sfx/$f"
done
# V5 typing: the densest 2.4 s of Mixkit keyboard #1386
[ -s public/sfx/keyboard-typing.mp3 ] || ffmpeg -v error -y -ss 13.5 -t 2.4 -i public/sfx/keyboard-typing-full.mp3 -af "afade=t=in:d=0.02,afade=t=out:st=2.1:d=0.3" -c:a libmp3lame -q:a 2 public/sfx/keyboard-typing.mp3
# V6 lock tick: one click (the loudest, at 0.664 s) of Mixkit "Clock ticker single" #1061
[ -s public/sfx/tick-click.mp3 ] || ffmpeg -v error -y -ss 0.664 -t 0.06 -i public/sfx/clock-tick-single.mp3 -af "afade=t=out:st=0.035:d=0.025" -c:a libmp3lame -q:a 2 public/sfx/tick-click.mp3
[ -s public/audio/v3-bed.wav ] || python3 -I scripts/audio/v3_bed.py public/audio/sounds-good.mp3 public/audio/v3-bed.wav
echo "assets ready; now run: python3 -I scripts/audio/mix.py src/v1/timeline.json public/audio/mix-v1.wav (and v2-v6; V6 also writes the no-music mix: ... src/v6/timeline.json public/audio/mix-v6.wav public/audio/mix-v6-nobgm.wav)"
