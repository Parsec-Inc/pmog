#!/bin/sh
# Renders every sprite in art/*.js with the pixelcore skill into assets/{sprites,dlc/prison,avatar}/.
# Needs the skill, Node >= 22, Chrome or Chromium (CHROME=/path) and Python with Pillow. PREVIEW=dir keeps the sheets.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
skill=$(readlink -f "${PIXELCORE:-$HOME/.agents/skills/pixelcore}") # the scripts do nothing when run through a symlink
tmp=$(mktemp -d)
trap 'node "$skill/scripts/serve.mjs" --stop --port 8765 >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
node "$skill/scripts/new-project.mjs" "$tmp/p" --size 960x2400 >/dev/null
cp "$root"/art/*.js "$tmp/p/"
cd "$tmp/p"
PX_PORT=8765 node "$skill/scripts/shot.mjs" index.html --out "$tmp/render.png" --t 0 --strict
python3 "$root/art/export.py" "$tmp/render.png" "$root/art" "$root/assets" "${PREVIEW:-$tmp/preview}"

# The avatar layers: the same engine and kit, their own page.
cp "$root/art/avatar.js" "$tmp/p/main.js"
PX_PORT=8765 node "$skill/scripts/shot.mjs" index.html --out "$tmp/avatar.png" --t 0 --strict
PYTHONDONTWRITEBYTECODE=1 python3 "$root/art/export_avatar.py" "$tmp/avatar.png" "$root/art" "$root/assets/avatar"
