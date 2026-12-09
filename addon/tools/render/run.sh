#!/usr/bin/env bash
# addon/tools/render/run.sh
# Renders every scenario (or the ones named) to design/reviews/2026-12-09-dark-ledger/addon/<board>.png:
# the addon's own Lua runs on plain Lua 5.4 over the test mock, the frame tree goes to JSON, and
# Chromium paints it. Any failed dump or render fails the run.
#
#   addon/tools/render/run.sh                 every board
#   addon/tools/render/run.sh 01-me 02-gear   only these
#
# FS_ADDON_DIR points the dump at another copy of ForeverSixty (relative to addon/ or absolute).
# LUA and OUT_DIR override the interpreter and the output folder.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ADDON="$(cd "$HERE/../.." && pwd)"
ROOT="$(cd "$ADDON/.." && pwd)"
LUA="${LUA:-/opt/homebrew/opt/lua@5.4/bin/lua5.4}"
OUT_DIR="${OUT_DIR:-$ROOT/design/reviews/2026-12-09-dark-ledger/addon}"
DUMPS="$HERE/out"
ROCKS="${LUA_ROCKS_PATH:-$HOME/.luarocks/share/lua/5.4/?.lua}"

mkdir -p "$OUT_DIR" "$DUMPS" "$HERE/.cache"

node "$HERE/world.mjs"
if [[ ! -f "$HERE/fonts.json" ]]; then
	node "$HERE/measure.mjs"
fi

if [[ $# -gt 0 ]]; then
	boards=("$@")
else
	boards=()
	for scenario in "$HERE"/scenarios/[0-9]*.lua; do
		boards+=("$(basename "$scenario" .lua)")
	done
fi

failed=0
for board in "${boards[@]}"; do
	dump="$DUMPS/$board.json"
	if ! (cd "$ADDON" && TZ=UTC "$LUA" -e "package.path='$ROCKS;'..package.path" \
		tools/render/dump.lua "tools/render/scenarios/$board.lua" "$dump"); then
		echo "render: dump failed for $board" >&2
		failed=1
		continue
	fi
	if ! node "$HERE/render.mjs" "$dump" "$OUT_DIR/$board.png"; then
		echo "render: paint failed for $board" >&2
		failed=1
	fi
done
exit "$failed"
