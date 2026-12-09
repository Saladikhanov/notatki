#!/usr/bin/env bash
# Builds a scratch copy of the project with the sample posts published, so the checks for cards, feeds and
# structured data have posts to read. The repo is never changed: `draft` stays true there. Nothing is published.
#
#   scripts/with-sample-posts.sh            builds in a new scratch folder and prints its path
#   scripts/with-sample-posts.sh --clean P  deletes the scratch folder P
set -euo pipefail

if [ "${1:-}" = "--clean" ]; then
  case "${2:-}" in
    */notatki-scratch.*) rm -rf "$2" && echo "deleted $2" ;;
    *) echo "refusing to delete: not a notatki-scratch folder" >&2; exit 1 ;;
  esac
  exit 0
fi

root="$(cd "$(dirname "$0")/.." && pwd)"
scratch="$(mktemp -d "${TMPDIR:-/tmp}/notatki-scratch.XXXXXX")"
rsync -a --exclude node_modules --exclude dist --exclude .git --exclude .astro --exclude .claude "$root/" "$scratch/"
ln -s "$root/node_modules" "$scratch/node_modules"
# Publish every post in the copy only.
find "$scratch/src/content/posts" -name 'index.*.md*' -exec sed -i.bak 's/^draft: true$/draft: false/' {} +
find "$scratch/src/content/posts" -name '*.bak' -delete
( cd "$scratch" && npx astro build )
echo "scratch build: $scratch/dist"
echo "delete it with: scripts/with-sample-posts.sh --clean $scratch"
