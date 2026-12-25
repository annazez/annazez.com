#!/bin/sh
# Builds the site in a second folder, and compares it with the first build, byte for byte.
#
# Cloudflare and GitHub build the site in a folder of their own. If the path of a folder gets into a file, the live site
# is not the build of `main`, and the weekly check of the live site fails. This check finds the fault before the merge.
#
# Use: `pnpm run build`, then `pnpm run test:build`
set -eu

folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT

tar -c --exclude=./.git --exclude=./dist --exclude=./.astro . | tar -x -C "$folder"
(cd "$folder" && pnpm run build > /dev/null)
diff -r dist "$folder/dist"
echo "The build is the same in a second folder."
