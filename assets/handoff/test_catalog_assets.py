"""Offline tests using tiny synthetic fixtures, never modifying the real asset library."""
import io
import json
from pathlib import Path
import struct
import tempfile
import unittest
import zipfile

from catalog_assets import catalog, inspect_glb, scan_zip, sha256


def glb(**extra):
    meta = {"asset": {"version": "2.0"}, "animations": [{"name": "Wave"}], **extra}
    payload = json.dumps(meta).encode()
    payload += b" " * (-len(payload) % 4)
    return struct.pack("<4sIII4s", b"glTF", 2, 20 + len(payload), len(payload), b"JSON") + payload


def make_zip(model=None, clip="Wave", name="models/actor.glb"):
    memory = io.BytesIO()
    with zipfile.ZipFile(memory, "w") as archive:
        archive.writestr(name, model if model is not None else glb())
        archive.writestr("project.json", json.dumps({
            "title": "Test", "format": "hafiz-custom-v1", "duration": 2, "aspect": "landscape",
            "models": [{"id": "actor", "file": "models/actor.glb", "clip": clip}],
        }))
    return memory.getvalue()


def report():
    return {"archives": [], "models": [], "projects": [], "blenderSources": []}


class CatalogTest(unittest.TestCase):
    def test_glb_metadata(self):
        result = inspect_glb(glb(), "actor.glb")
        self.assertEqual(result["clips"], ["Wave"])
        self.assertEqual(result["skins"], 0)

    def test_bad_header_and_external_resource(self):
        for raw in (b"bad", glb(buffers=[{"uri": "remote.bin"}]),
                    glb(extensionsRequired=["KHR_draco_mesh_compression"]),
                    glb(nodes=[{}] * 5001)):
            with self.subTest(raw=raw[:20]), self.assertRaises(ValueError):
                inspect_glb(raw, "bad.glb")

    def test_project_clip_and_model(self):
        result = report()
        scan_zip(make_zip(), "test.zip", result)
        self.assertEqual(result["projects"][0]["models"][0]["clip"], "Wave")
        for raw in (make_zip(clip="Unknown"), make_zip(name="models/other.glb"),
                    make_zip(name="../models/actor.glb")):
            with self.subTest(raw=raw[:15]), self.assertRaises(ValueError):
                scan_zip(raw, "bad.zip", report())

    def test_manifest_and_determinism(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            raw = make_zip()
            (root / "test.zip").write_bytes(raw)
            manifest = root / "manifest.json"
            manifest.write_text(json.dumps({"format": "hafiz-handoff-v1", "assets": [
                {"filename": "test.zip", "size": len(raw), "sha256": sha256(raw)}
            ]}))
            self.assertEqual(catalog(root, manifest), catalog(root, manifest))
            (root / "test.zip").write_bytes(raw[:-1] + b"x")
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                catalog(root, manifest)


if __name__ == "__main__":
    unittest.main()
