#!/bin/bash
# Rotation search with the logged weave delay (engine default WeaveReaction Logged):
# pure melee vs the weave (light 8 s and heavy cadence, kick and no-kick builds).
set -u
S=${SCRATCH:?set SCRATCH to a dir holding gowork/go.work (fork replace), gen_weave.py and room for the binary}
REPO=/Users/jh/code/forever/.claude/worktrees/agent-a78b42dbf3a9fb6fd
ENGINE=/Users/jh/code/wowsims-forever-svweave
export GOWORK=$S/gowork/go.work
cd "$REPO" || exit 1
go build -o "$S/rotation-search" ./sim/cmd/rotation-search || exit 1

run() { # out-dir args...
  local out=$S/delay/$1; shift
  mkdir -p "$out"
  echo "== $out $(date +%T)"
  "$S/rotation-search" -repo-root . -spec hunter-survival -preset raid -confirm 10000 \
    -engine-src "$ENGINE" -out "$out" "$@" 2>&1 | grep -v "sims finished" | grep -E "baseline|wrote|rror|accepted|round" | tail -8
}

for seed in 1 50001; do
  run "melee-s$seed" -seed $seed -probe-only
done
for cadence in 8s heavy; do
  python3 "$S/gen_weave.py" . "$cadence"
  for build in 220151 221051; do
    for seed in 1 50001; do
      run "weave-$cadence-$build-s$seed" -seed $seed -variant weave \
        -build-code "FS1:1.60.1.71309:hunter:night-elf:0/00530501114/500230230050$build:" \
        -gear main_hand=12784 -gear off_hand=0
    done
  done
done
echo "== done $(date +%T)"
