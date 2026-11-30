#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if [[ "$(uname -s)" != Darwin ]]; then
  echo "The iOS project requires macOS and Xcode." >&2
  exit 1
fi
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a<22||(a===22&&b<12)){console.error("Node 22.12+ required (Node 24 recommended).");process.exit(1)}'
XCODE_VERSION="$(xcodebuild -version | head -n 1)"
if [[ ! "$XCODE_VERSION" =~ ^Xcode[[:space:]]+([0-9]+) ]] || [[ "${BASH_REMATCH[1]}" -lt 26 ]]; then
  echo "Capacitor 8 requires Xcode 26 or newer. Found: $XCODE_VERSION" >&2
  exit 1
fi
npm ci --legacy-peer-deps
if [[ -f native/package-lock.json ]]; then
  npm --prefix native ci
else
  npm --prefix native install
fi
./node_modules/.bin/tsc -p native/tsconfig.json
npm run build -- --mode ios
test -f dist-ios/index.html
cd native
CAP="./node_modules/.bin/cap"
if [[ ! -d ios/App/App.xcodeproj ]]; then
  "$CAP" add ios --packagemanager SPM
  # Reuse the web app icon for the generated universal app icon when available.
  ICON="ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png"
  if [[ -f "$ICON" && -f "$ROOT/public/icon-512.png" ]]; then
    sips -z 1024 1024 "$ROOT/public/icon-512.png" --out "$ICON" >/dev/null
  fi
fi
"$CAP" sync ios
echo "Xcode project: $ROOT/native/ios/App/App.xcodeproj"
if [[ "${1:-}" != "--no-open" ]]; then
  "$CAP" open ios
fi
