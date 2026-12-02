#!/usr/bin/env bash
# Builds the Apple Intelligence helper and registers it as a native messaging host
# for Thunderbird (and Firefox-based clients) for the current user.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
NAME="thunder_lightning_apple"
EXT_ID="thunder-lightning@thunderlightning.app"
DEST_DIR="$HOME/Library/Application Support/ThunderLightning"
BIN="$DEST_DIR/$NAME"

if [[ "$(uname)" != "Darwin" ]]; then echo "Solo para macOS." >&2; exit 1; fi
if ! command -v swiftc >/dev/null; then echo "Necesitas las Command Line Tools de Xcode: xcode-select --install" >&2; exit 1; fi

mkdir -p "$DEST_DIR"
echo "→ Compilando helper…"
swiftc -O -parse-as-library -o "$BIN" "$HERE/main.swift" 2>/dev/null || swiftc -O -o "$BIN" "$HERE/main.swift"
codesign --force --sign - "$BIN" >/dev/null 2>&1 || true

MANIFEST=$(cat <<JSON
{
  "name": "$NAME",
  "description": "Thunder Lightning – Apple Intelligence bridge",
  "path": "$BIN",
  "type": "stdio",
  "allowed_extensions": ["$EXT_ID"]
}
JSON
)

for dir in "$HOME/Library/Mozilla/NativeMessagingHosts" \
           "$HOME/Library/Application Support/Mozilla/NativeMessagingHosts" \
           "$HOME/Library/Application Support/Thunderbird/NativeMessagingHosts"; do
  mkdir -p "$dir"
  printf '%s\n' "$MANIFEST" > "$dir/$NAME.json"
  echo "→ Registrado en: $dir/$NAME.json"
done

echo "→ Comprobando estado…"
python3 - "$BIN" <<'PY'
import json, struct, subprocess, sys
p = subprocess.Popen([sys.argv[1]], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
msg = json.dumps({"action": "status"}).encode()
p.stdin.write(struct.pack("<I", len(msg)) + msg); p.stdin.close()
n = struct.unpack("<I", p.stdout.read(4))[0]
print(json.dumps(json.loads(p.stdout.read(n)), ensure_ascii=False, indent=2))
PY
echo "✓ Listo. En Thunderbird: Opciones de Thunder Lightning › Asistente IA › Proveedor = Apple Intelligence › Probar proveedor."
