"""Check the shipped wardrobe parts and project layouts without Blender."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile
from restore import restore

class Wardrobe(unittest.TestCase):
    def test_recovery(self):
        with TemporaryDirectory() as d:
            out = Path(d)
            restore(out)
            for path in out.glob('*.zip'):
                with ZipFile(path) as z:
                    self.assertIsNone(z.testzip())
                    if 'Sumber' in path.name:
                        continue
                    q = json.loads(z.read('project.json'))
                    self.assertEqual(q['format'], 'hafiz-custom-v1')
                    self.assertEqual(q['duration'], 12 if 'Hoodie' in path.name else 14)
                    self.assertEqual({m['file'] for m in q['models']}, {'models/Sky.glb', 'models/Rose.glb'})
                    for model in q['models']:
                        b = z.read(model['file'])
                        self.assertEqual(b[:4], b'glTF')
                        self.assertEqual(len(b), int.from_bytes(b[8:12], 'little'))
                        doc = json.loads(b[20:20+int.from_bytes(b[12:16], 'little')])
                        self.assertIn(model['clip'], {a['name'] for a in doc['animations']})
            self.assertEqual(len(list(out.glob('*.zip'))), 8)
