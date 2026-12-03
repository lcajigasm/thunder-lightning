#!/bin/sh
# Builds in dist/:
#   thunder-lightning-<version>.xpi         for GitHub releases; updates itself from the latest release
#   thunder-lightning-<version>-atn.xpi     for addons.thunderbird.net (no update_url: ATN updates it)
#   thunder-lightning-<version>-source.zip  source archive for addons.thunderbird.net reviewers
#   thunder-lightning-<version>-atn-submission.zip  the two above together; the only ATN file a
#                                           release carries, so nobody installs the -atn.xpi by mistake
#                                           (it never updates itself)
# and dist/updates.json, the update manifest the GitHub .xpi reads (see scripts/self-update.mjs).
set -eu
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./extension/manifest.json').version")
XPI="dist/thunder-lightning-$VERSION.xpi"
ATN="dist/thunder-lightning-$VERSION-atn.xpi"
SRC="dist/thunder-lightning-$VERSION-source.zip"
SUB="dist/thunder-lightning-$VERSION-atn-submission.zip"
mkdir -p dist
rm -f "$XPI" "$ATN" "$SRC" "$SUB" dist/updates.json

(cd extension && zip -qr -X "../$ATN" . -x '.*' -x '*/.DS_Store')

TMP=$(mktemp -d)
trap 'case "$TMP" in /*tmp*) rm -rf "$TMP" ;; esac' EXIT
cp -R extension "$TMP/extension"
node scripts/self-update.mjs manifest "$TMP/extension/manifest.json" ${UPDATE_URL:+"$UPDATE_URL"}
(cd "$TMP/extension" && zip -qr -X - . -x '.*' -x '*/.DS_Store') > "$XPI"
node scripts/self-update.mjs updates "$XPI" dist/updates.json

git ls-files -z 2>/dev/null | xargs -0 zip -q -X "$SRC" 2>/dev/null || \
  zip -qr -X "$SRC" extension native scripts tests docs \
    package.json package-lock.json README.md LICENSE PRIVACY.md -x '*/.DS_Store'
(cd dist && zip -q -X "$(basename "$SUB")" "$(basename "$ATN")" "$(basename "$SRC")")
echo "$XPI"
echo "$ATN"
echo "$SRC"
echo "$SUB"
echo "dist/updates.json"
