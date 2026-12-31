#!/usr/bin/env python3
"""Restore verified HAFIZ assets from the handoff manifest."""
import argparse
import hashlib
import json
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parent
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", type=Path, default=Path("hafiz-local-assets"))
parser.add_argument("--extract", action="store_true")
parser.add_argument("--list", action="store_true")
args = parser.parse_args()
for asset in manifest["assets"]:
    if args.list:
        print(f'{asset["filename"]}: {asset["size"]:,} bytes')
        continue
    args.output.mkdir(parents=True, exist_ok=True)
    target = args.output / asset["filename"]
    tmp = target.with_suffix(target.suffix + ".tmp")
    digest = hashlib.sha256()
    size = 0
    with tmp.open("wb") as out:
        for part in asset["parts"]:
            data = (root / part["file"]).read_bytes()
            if len(data) != part["size"] or hashlib.sha256(data).hexdigest() != part["sha256"]:
                raise ValueError(f'Invalid part: {part["file"]}')
            out.write(data)
            digest.update(data)
            size += len(data)
    if digest.hexdigest() != asset["sha256"] or size != asset["size"]:
        raise ValueError(f'Invalid assembled archive: {asset["filename"]}')
    tmp.replace(target)
    if args.extract and target.suffix == ".zip":
        dest = (args.output / target.stem).resolve()
        with zipfile.ZipFile(target) as bundle:
            for item in bundle.infolist():
                if not (dest / item.filename).resolve().is_relative_to(dest):
                    raise ValueError(f"Unsafe archive path: {item.filename}")
            bundle.extractall(dest)
    print(f"Verified {target}")
