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
# each row: | `name.mp3` | licence | [description · ]https://url |
grep -E '^\| `[a-z0-9-]+\.mp3` \|' public/sfx/ATTRIBUTION.md | while IFS= read -r row; do
  f=$(echo "$row" | grep -oE '`[a-z0-9-]+\.mp3`' | head -1 | tr -d '`')
  url=$(echo "$row" | grep -oE 'https://[^ |]+' | head -1)
  [ -n "$url" ] && get "$url" "public/sfx/$f"
done
[ -s public/audio/v3-bed.wav ] || python3 -I scripts/audio/v3_bed.py public/audio/sounds-good.mp3 public/audio/v3-bed.wav
echo "assets ready; now run: python3 -I scripts/audio/mix.py src/v1/timeline.json public/audio/mix-v1.wav (and v2, v3)"
