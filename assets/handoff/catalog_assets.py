#!/usr/bin/env python3
"""Generate a deterministic, read-only catalog of the verified handoff archives.

This is a structural preflight, not a Blender render, full glTF validator,
or approval of the asset's visual quality.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import struct
import zipfile

HERE = Path(__file__).resolve().parent
MIB = 1024 * 1024
UNSUPPORTED_COMPRESSION = {
    "KHR_draco_mesh_compression", "EXT_meshopt_compression", "KHR_texture_basisu",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def inspect_glb(data, path):
    require(len(data) >= 20, f"{path}: truncated GLB")
    magic, version, length, json_size, json_type = struct.unpack_from("<4sIII4s", data)
    require(magic == b"glTF" and version == 2 and length == len(data),
            f"{path}: invalid GLB 2.0 header")
    require(json_type == b"JSON" and 0 < json_size <= 8 * MIB
            and json_size % 4 == 0 and 20 + json_size <= length,
            f"{path}: invalid GLB JSON chunk")
    meta = json.loads(data[20:20 + json_size])
    require(meta.get("asset", {}).get("version") == "2.0",
            f"{path}: expected glTF 2.0")
    # Follow the current engine/custom.js limits. No URI (even data:) is
    # accepted by its GLB loader. This is intentionally a preflight only.
    require(not any("uri" in item for key in ("buffers", "images")
                    for item in meta.get(key, [])), f"{path}: non-embedded resource")
    required_extensions = sorted(meta.get("extensionsRequired", []))
    require(not UNSUPPORTED_COMPRESSION.intersection(required_extensions),
            f"{path}: required compression decoder is unsupported")
    node_count = len(meta.get("nodes", []))
    image_count = len(meta.get("images", []))
    accessor_count = sum(a["count"] for a in meta.get("accessors", []))
    require(node_count <= 5000 and image_count <= 64 and accessor_count <= 12000000,
            f"{path}: model exceeds custom engine complexity limits")
    return {
        "path": path, "bytes": length, "sha256": sha256(data),
        "nodes": node_count, "meshes": len(meta.get("meshes", [])),
        "skins": len(meta.get("skins", [])), "images": image_count,
        "accessorElements": accessor_count,
        "clips": [a.get("name", "") for a in meta.get("animations", [])],
        "requiredExtensions": required_extensions,
    }


def check_project(data, glbs, archive, path):
    project = json.loads(data)
    require(project.get("format") == "hafiz-custom-v1", f"{path}: unexpected project format")
    require(isinstance(project.get("title"), str) and project.get("aspect") in ("portrait", "landscape"),
            f"{path}: missing title or invalid aspect")
    duration = project.get("duration")
    require(type(duration) in (int, float) and 0 < duration <= 600,
            f"{path}: invalid duration")
    models = project.get("models", [])
    require(isinstance(models, list) and len(models) <= 24, f"{path}: invalid models")
    require(archive["expandedBytes"] <= 150 * MIB and archive["bytes"] <= 100 * MIB,
            f"{path}: renderer ZIP size limit exceeded")
    references = []
    ids = set()
    total = 0
    for model in models:
        name, identifier = model.get("file"), model.get("id")
        require(isinstance(identifier, str) and re.fullmatch(r"[-\w]{1,80}", identifier, re.ASCII)
                and identifier not in ids, f"{path}: invalid or duplicate model ID")
        ids.add(identifier)
        require(isinstance(name, str) and re.fullmatch(r"models/[\w .-]+\.glb", name, re.I | re.ASCII)
                and name in glbs, f"{path}: missing or invalid model {name}")
        target = glbs[name]
        total += target["bytes"]
        require(total <= 100 * MIB, f"{path}: total model size exceeds 100 MiB")
        if "clip" in model:
            require(model["clip"] in target["clips"], f"{path}: unknown clip {model['clip']}")
        references.append({"id": identifier, "file": name, "clip": model.get("clip")})
    return {"path": path, "title": project.get("title"), "duration": duration,
            "format": project["format"], "models": references}


def scan_zip(data, path, report, depth=0):
    require(depth <= 2, f"{path}: unexpected nested ZIP depth")
    with zipfile.ZipFile(io.BytesIO(data)) as bundle:
        entries = bundle.infolist()
        names = [e.filename for e in entries]
        require(len(names) == len(set(names)), f"{path}: duplicate ZIP names")
        for name in names:
            parts = PurePosixPath(name).parts
            require(not name.startswith("/") and "\\" not in name and ".." not in parts
                    and not re.match(r"^[A-Za-z]:", name), f"{path}: unsafe ZIP path {name}")
        expanded = sum(e.file_size for e in entries)
        require(expanded <= 250 * MIB, f"{path}: catalog expanded size limit exceeded")
        bad = bundle.testzip()
        require(bad is None, f"{path}: ZIP CRC failed: {bad}")
        archive = {"path": path, "bytes": len(data), "expandedBytes": expanded,
                   "files": len([e for e in entries if not e.is_dir()])}
        report["archives"].append(archive)
        glbs = {}
        for entry in sorted(entries, key=lambda e: e.filename):
            if entry.is_dir():
                continue
            name = entry.filename
            locator = f"{path}!/{name}"
            suffix = PurePosixPath(name).suffix.lower()
            if suffix == ".glb":
                info = inspect_glb(bundle.read(entry), locator)
                glbs[name] = info
                report["models"].append(info)
            elif suffix == ".zip":
                scan_zip(bundle.read(entry), locator, report, depth + 1)
            elif suffix == ".blend":
                report["blenderSources"].append(locator)
        if "project.json" in names:
            report["projects"].append(check_project(
                bundle.read("project.json"), glbs, archive, path))


def catalog(asset_dir, manifest_path=HERE / "manifest.json"):
    manifest_bytes = manifest_path.read_bytes()
    manifest = json.loads(manifest_bytes)
    require(manifest.get("format") == "hafiz-handoff-v1", "Unknown handoff manifest")
    report = {
        "format": "hafiz-asset-catalog-v1", "manifestSha256": sha256(manifest_bytes),
        "packages": [], "archives": [], "models": [], "projects": [], "blenderSources": [],
        "scope": "Manifest SHA-256, ZIP CRC, GLB metadata and project model/clip references only; no visual approval.",
    }
    for asset in manifest["assets"]:
        name = asset["filename"]
        require(PurePosixPath(name).name == name and "\\" not in name,
                f"Unsafe manifest filename: {name}")
        data = (asset_dir / name).read_bytes()
        require(len(data) == asset["size"] and sha256(data) == asset["sha256"],
                f"{name}: manifest size/SHA-256 mismatch")
        report["packages"].append({"path": name, "bytes": len(data), "sha256": asset["sha256"]})
        if name.lower().endswith(".zip"):
            scan_zip(data, name, report)
        elif name.lower().endswith(".glb"):
            report["models"].append(inspect_glb(data, name))
        else:
            raise ValueError(f"{name}: unsupported handoff package type")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--assets", type=Path, default=Path("hafiz-local-assets"))
    parser.add_argument("--output", type=Path, help="Write JSON after all checks pass; default stdout")
    parser.add_argument("--check", type=Path, help="Compare against an existing catalog")
    args = parser.parse_args()
    try:
        report = catalog(args.assets)
        rendered = json.dumps(report, indent=2, ensure_ascii=False) + "\n"
        if args.check:
            require(json.loads(args.check.read_text(encoding="utf-8")) == report,
                    "Catalog is stale; regenerate it from verified packages")
        if args.output:
            args.output.write_text(rendered, encoding="utf-8")
        elif not args.check:
            print(rendered, end="")
        if args.check:
            print(f"Verified catalog: {args.check}")
    except (OSError, ValueError, KeyError, TypeError, zipfile.BadZipFile, struct.error) as exc:
        parser.exit(1, f"Catalog failed: {exc}\n")


if __name__ == "__main__":
    main()
