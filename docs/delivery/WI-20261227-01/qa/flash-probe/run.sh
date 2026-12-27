#!/bin/zsh
# base, then head; one after the other (both use ports 4173 and 4174). Removes its own files from both trees.
D=${0:A:h}
BASE=${1:?usage: run.sh <checkout of a647a12f> <checkout of this branch>}
HEAD=${2:?usage: run.sh <checkout of a647a12f> <checkout of this branch>}
rm -rf $D/out; mkdir -p $D/out
for side tree in base "$BASE" head "$HEAD"; do
  cp $D/zz-flash-scan.ts $D/zz-flash-probe.spec.ts $tree/e2e/
  (cd $tree && SIDE=$side OUT=$D/out pnpm e2e zz-flash-probe > $D/out/$side.log 2>&1; echo "$side pnpm exit $?")
  rm -f $tree/e2e/zz-flash-scan.ts $tree/e2e/zz-flash-probe.spec.ts
done
python3 $D/compare.py $D/out
