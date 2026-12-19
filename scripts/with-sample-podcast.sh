#!/usr/bin/env bash
# Builds a scratch copy of the project in which the newest published post has a `podcast` block, so the podcast
# pages, the Listen link and the Podcast tab can be checked. The repo is never changed. The audio is not served:
# the pages build, the player needs the real file.
#
#   scripts/with-sample-podcast.sh            builds in a new scratch folder and prints its path
#   scripts/with-sample-podcast.sh --clean P  deletes the scratch folder P
set -euo pipefail

if [ "${1:-}" = "--clean" ]; then
  case "${2:-}" in
    */notatki-podcast.*) rm -rf "$2" && echo "deleted $2" ;;
    *) echo "refusing to delete: not a notatki-podcast folder" >&2; exit 1 ;;
  esac
  exit 0
fi

root="$(cd "$(dirname "$0")/.." && pwd)"
scratch="$(mktemp -d "${TMPDIR:-/tmp}/notatki-podcast.XXXXXX")"
rsync -a --exclude node_modules --exclude dist --exclude .git --exclude .astro --exclude .claude --exclude podcast-audio "$root/" "$scratch/"
ln -s "$root/node_modules" "$scratch/node_modules"
host="$(grep -o "audioHost: '[^']*'" "$root/src/config/site.ts" | sed "s/audioHost: '//;s/'//")"
# Pick the first post that has no podcast block and is not a draft; add the block to both language files.
for dir in "$scratch"/src/content/posts/*/; do
  slug="$(basename "$dir")"
  if ! grep -q '^podcast:' "$dir/index.en.mdx" 2>/dev/null && grep -q '^draft: false' "$dir/index.en.mdx" 2>/dev/null; then
    for lang in en uk; do
      python3 - "$dir/index.$lang.mdx" "$host/$slug.m4a" <<'PY'
import sys
path, audio = sys.argv[1], sys.argv[2]
text = open(path).read()
block = f"podcast:\n  audio: {audio}\n  duration: 600\n  bytes: 4800000\n"
text = text.replace("\ndraft: false\n", "\ndraft: false\n" + block, 1)
open(path, "w").write(text)
PY
    done
    find "$dir" -name '*.bak' -delete
    echo "sample episode on post: $slug"
    break
  fi
done
( cd "$scratch" && npx astro build )
echo "scratch build: $scratch/dist"
echo "check it with: node scripts/check-podcast.ts $scratch/dist"
echo "delete it with: scripts/with-sample-podcast.sh --clean $scratch"
