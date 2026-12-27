#!/usr/bin/env python3
"""Verify the exact source subset and cleared original library display asset."""
import hashlib,json,pathlib
docs=pathlib.Path(__file__).resolve().parent
src=docs/'public-v19-source'
record=json.loads((docs/'public-v19-source-manifest.json').read_text())
seen=set()
for item in record['files']:
    relative=pathlib.PurePosixPath(item['path'])
    if relative.is_absolute() or '..' in relative.parts or relative.as_posix() in seen:
        raise SystemExit('Invalid manifest path')
    seen.add(relative.as_posix())
    file=src/relative
    if file.is_symlink() or not file.is_file() or file.stat().st_size!=item['bytes']:
        raise SystemExit(f'Missing, symlinked, or wrong-size snapshot: {relative}')
    digest=hashlib.sha256()
    with file.open('rb') as stream:
        while chunk:=stream.read(1024*1024):
            digest.update(chunk)
    if digest.hexdigest()!=item['sha256']:
        raise SystemExit(f'Snapshot hash mismatch: {relative}')
actual={p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file() or p.is_symlink()}
if actual!=seen:
    raise SystemExit('Unexpected or missing snapshot files')
print(f'PASS {len(seen)} exact archived source/display files; this is not a full hosted-build verification')
