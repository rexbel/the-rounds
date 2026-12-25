"""Retrieve only approved MIT Rocketbox files; verify exact pin and digests before writing."""
import concurrent.futures
import hashlib
import json
import pathlib
import sys
import urllib.parse
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
PIN = "0943055db6ec570bcef9f2c8b41c9e5467c808f9"
MANIFEST = json.loads((HERE / "manifest.json").read_text())
if MANIFEST.get("commit") != PIN or len(MANIFEST.get("files", [])) != 22:
    raise ValueError("Unexpected Rocketbox source pin or file count")
DEST = pathlib.Path(sys.argv[1]).resolve()
DEST.mkdir(parents=True, exist_ok=True)
BASE = f"https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/{PIN}/"


def get(rec):
    rel = pathlib.PurePosixPath(rec["path"])
    if rel.is_absolute() or ".." in rel.parts or "\\" in str(rel):
        raise ValueError(f"Unsafe source path: {rel!s}")
    p = (DEST / str(rel)).resolve()
    if not p.is_relative_to(DEST):
        raise ValueError(f"Source path escapes destination: {rel!s}")
    p.parent.mkdir(parents=True, exist_ok=True)
    if p.exists():
        b = p.read_bytes()
    else:
        with urllib.request.urlopen(BASE + urllib.parse.quote(str(rel)), timeout=90) as response:
            b = response.read(int(rec["bytes"]) + 1)
    blob = hashlib.sha1(b"blob " + str(len(b)).encode() + b"\0" + b).hexdigest()
    if (len(b) != rec["bytes"] or hashlib.sha256(b).hexdigest() != rec["sha256"]
            or blob != rec["git_blob_sha1"]):
        raise ValueError(f"Pinned source hash mismatch: {rel!s}")
    if not p.exists():
        p.write_bytes(b)
    return str(rel)

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for p in pool.map(get, MANIFEST["files"]):
        print("Verified", p)
