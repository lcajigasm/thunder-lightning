#!/bin/sh
# Removes the Thunder Lightning Apple Intelligence native messaging host.
set -eu
NAME="thunder_lightning_apple"
rm -f "$HOME/Library/Mozilla/NativeMessagingHosts/$NAME.json" \
      "$HOME/Library/Application Support/Mozilla/NativeMessagingHosts/$NAME.json" \
      "$HOME/Library/Application Support/Thunderbird/NativeMessagingHosts/$NAME.json"
rm -rf "$HOME/Library/Application Support/ThunderLightning"
echo "Helper de Apple Intelligence desinstalado."
