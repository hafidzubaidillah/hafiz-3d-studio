"""Refresh the downloadable Director, or check it without changing files."""
import argparse
import base64
import io
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
skill = root / 'skills/hafiz-3d-director'
source = {p.relative_to(skill.parent).as_posix(): p.read_bytes()
          for p in sorted(skill.rglob('*')) if p.is_file()
          and '__pycache__' not in p.parts and p.suffix != '.pyc'}
page = root / 'claude.html'
html = page.read_text(encoding='utf-8')
pattern = r'data:application/zip;base64,([A-Za-z0-9+/=]+)'
version = re.search(r'^# HAFIZ 3D Director — v([\d.]+)', (skill / 'SKILL.md').read_text(encoding='utf-8'), re.M)[1]
studio = re.search(r"engineVersion'\).textContent='HAFIZ ([\d.]+)", (root / 'studio.js').read_text(encoding='utf-8'))[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
check = parser.parse_args().check
manifest_path = skill / 'manifest.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
if manifest['version'] != version or manifest['studio'] != studio:
    if check:
        raise SystemExit('Stale manifest versions. Run python3 tools/sync_director.py')
    manifest.update(version=version, studio=studio)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
    source[f'{skill.name}/manifest.json'] = manifest_path.read_bytes()
topics = manifest['topics']
for name, item in topics.items():
    if not set(item['needs']).issubset(topics):
        raise SystemExit(f'Unknown topic dependency in {name}')
    for path in [item['file'], *item['examples']]:
        if f'{skill.name}/{path}' not in source:
            raise SystemExit('Missing Director resource: ' + path)
indexed = {e for t in topics.values() for e in t['examples']}
if indexed != {p.relative_to(skill).as_posix() for p in (skill/'examples').glob('*.json')}:
    raise SystemExit('Example list is out of sync')
if check:
    data = base64.b64decode(re.search(pattern, html)[1], validate=True)
    with ZipFile(io.BytesIO(data)) as archive:
        if len(archive.namelist()) != len(source) or {n:archive.read(n) for n in archive.namelist()} != source:
            raise SystemExit('Stale skill ZIP. Run python3 tools/sync_director.py')
else:
    buf = io.BytesIO()
    with ZipFile(buf, 'w') as archive:
        for name, content in source.items():
            archive.writestr(ZipInfo(name), content, compress_type=ZIP_DEFLATED)
    data = buf.getvalue()
    html = re.sub(pattern, 'data:application/zip;base64,' + base64.b64encode(data).decode(), html, count=1)
for regex, label in [(r'HAFIZ-Director-[\d.]+\.zip', f'HAFIZ-Director-{version}.zip'),
                     (r'Skill v[\d.]+', 'Skill v' + version),
                     (r'Studio [\d.]+(?= · Audio V6)', 'Studio ' + studio),
                     (r'[\d.]+ KiB', f'{len(data)/1024:.1f} KiB')]:
    if not re.search(regex, html):
        raise SystemExit('Missing download label ' + label)
    if check and re.search(regex, html)[0] != label:
        raise SystemExit('Refresh download label ' + label)
    html = re.sub(regex, label, html)
if not check:
    page.write_text(html, encoding='utf-8')
print('Director', version, 'Studio', studio, len(source), 'files')
