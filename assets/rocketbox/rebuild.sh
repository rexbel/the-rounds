#!/bin/sh
# Run from repository checkout. Requires Blender 4.5 LTS + Python 3, network only for MIT pinned source files.
set -eu
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
: "${BLENDER:=blender}"
: "${ROCKETBOX_ORIGINAL_HERO:=$HERE/../playable-doctor.blend}"
export ROCKETBOX_ORIGINAL_HERO
WORK=$(mktemp -d "${TMPDIR:-/tmp}/rounds-rocketbox.XXXXXX")
export ROCKETBOX_STUDY_ROOT="$WORK/study"
I="$WORK/integration"
mkdir -p "$ROCKETBOX_STUDY_ROOT" "$I"
cp "$HERE/study/"*.py "$ROCKETBOX_STUDY_ROOT/"
cp "$HERE/integration/"*.py "$I/"
python3 "$HERE/fetch_sources.py" "$ROCKETBOX_STUDY_ROOT/source"
S="$ROCKETBOX_STUDY_ROOT"
run() { "$BLENDER" --factory-startup --background "$@"; }
run --python "$S/prepare.py"
run "$S/donor-03-relaxed.blend" --python "$S/adapt.py"
run "$ROCKETBOX_ORIGINAL_HERO" --python "$S/original_transforms.py"
run "$S/rocketbox-hero-study.blend" --python "$S/repair_eyes.py"
run "$S/rocketbox-hero-study-repaired.blend" --python "$S/repair_finish.py"
run "$S/rocketbox-hero-study-final.blend" --python "$I/runtime_prep.py"
run "$I/runtime-draft.blend" --python "$I/garment_pass.py"
run "$I/garment-candidate.blend" --python "$I/clearance.py"
run "$I/garment-clearance.blend" --python "$I/seam.py"
run "$I/art-final.blend" --python "$I/optimize_export.py"
run --python "$I/validate_glb.py"
printf 'Isolated rebuilt outputs: %s\n' "$I"
