#!/bin/sh
# Rebuild in secure isolated scratch, never overwrites accepted hospital or live site.
set -eu
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
REPO=$(CDPATH= cd -- "$HERE/../.." && pwd)
: "${BLENDER:=blender}"
: "${ROUNDS_HOSPITAL_GLB:=$REPO/public/models/hospital.glb}"
: "${ROUNDS_HOSPITAL_BLEND:=$REPO/assets/hospital-v6.blend}"
export ROUNDS_HOSPITAL_GLB
WORK=$(mktemp -d "${TMPDIR:-/tmp}/rounds-campus.XXXXXX")
cp "$HERE/"*.py "$WORK/"; cp -R "$HERE/source" "$WORK/"
run() { "$BLENDER" --factory-startup --background "$@"; }
run "$ROUNDS_HOSPITAL_BLEND" --python "$WORK/retire_manifest_all.py"
run --python "$WORK/trim_base_all.py"
run --python "$WORK/build_teaching_ward.py"
run --python "$WORK/build_ops_lab.py"
CAMPUS_BASE="$WORK/hospital-base-trimmed-all.glb" CAMPUS_DETAILS="$WORK/teaching-ward-details.glb" CAMPUS_OUTPUT="$WORK/hospital-campus-intermediate.glb" python3 "$WORK/merge_campus.py"
CAMPUS_BASE="$WORK/hospital-campus-intermediate.glb" CAMPUS_DETAILS="$WORK/ops-lab-details.glb" CAMPUS_OUTPUT="$WORK/hospital-completed-campus.glb" python3 "$WORK/merge_campus.py"
run --python "$WORK/validate_campus.py"
printf 'Rebuilt isolated output: %s\n' "$WORK/hospital-completed-campus.glb"
