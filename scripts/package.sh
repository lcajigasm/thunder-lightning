#!/bin/sh
# Builds the installable .xpi and a source archive for addons.thunderbird.net reviewers.
set -eu
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./extension/manifest.json').version")
mkdir -p dist
rm -f "dist/thunder-lightning-$VERSION.xpi" "dist/thunder-lightning-$VERSION-source.zip"
(cd extension && zip -qr -X "../dist/thunder-lightning-$VERSION.xpi" . -x '.*' -x '*/.DS_Store')
git ls-files -z 2>/dev/null | xargs -0 zip -q -X "dist/thunder-lightning-$VERSION-source.zip" 2>/dev/null || \
  zip -qr -X "dist/thunder-lightning-$VERSION-source.zip" extension native scripts tests docs \
    package.json package-lock.json README.md LICENSE PRIVACY.md -x '*/.DS_Store'
echo "dist/thunder-lightning-$VERSION.xpi"
echo "dist/thunder-lightning-$VERSION-source.zip"
