#!/usr/bin/env bash
# Launch Riff as a standalone app window (no tabs, no address bar).
set -euo pipefail

# Resolve the repository from this script, not from a fixed absolute path.
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"

# RIFF_BROWSER overrides the browser command; otherwise use the first
# Chromium-based browser found on PATH.
browser="${RIFF_BROWSER:-}"
if [[ -z "$browser" ]]; then
  for candidate in brave brave-browser chromium chromium-browser google-chrome google-chrome-stable microsoft-edge; do
    if command -v "$candidate" >/dev/null 2>&1; then
      browser="$candidate"
      break
    fi
  done
fi
if [[ -z "$browser" ]]; then
  echo "run.sh: no Chromium-based browser found. Install one or set RIFF_BROWSER." >&2
  exit 1
fi

exec "$browser" \
  --app="file://$here/index.html" \
  --class=riff \
  --user-data-dir="${XDG_DATA_HOME:-$HOME/.local/share}/riff/profile" \
  --window-size=560,860 \
  --ozone-platform=x11 \
  --no-first-run \
  --no-default-browser-check \
  "$@"
