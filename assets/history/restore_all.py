#!/usr/bin/env python3
"""Restore the original studio handoff and character history with Python 3.9+."""
import argparse
import base64
import gzip
import hashlib
import io
import json
import lzma
import os
from pathlib import Path
import struct
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED
import zlib

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT.parent
INDEX = json.loads((ROOT / 'inventory.json').read_text('utf8'))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def checked(data, expected, label):
    if digest(data) != expected:
        raise ValueError(f'Invalid SHA-256: {label}')
    return data


def target(folder, name):
    dest = (folder / name).resolve()
    if not folder.resolve() in dest.parents:
        raise ValueError(f'Unsafe path: {name}')
    return dest


def save(folder, name, data):
    dest = target(folder, name)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists():
        if dest.read_bytes() != data:
            raise FileExistsError(f'{dest} differs. Choose a new --output directory.')
        return
    with dest.open('xb') as stream:
        stream.write(data)


def bundle(name):
    return b''.join(checked((ROOT / 'parts' / file).read_bytes(), sha, file)
                    for file, sha in INDEX['parts'][name].items())


def unpack(kind, references):
    # A range selects bytes in a verified previous model or the literal pool.
    with lzma.open(io.BytesIO(bundle(kind)), 'rb') as stream:
        size, = struct.unpack('<I', stream.read(4))
        recipes = json.loads(stream.read(size))
        pool = stream.read()
    sources = references + [pool]
    for name, (sha, ranges) in recipes.items():
        data = b''.join(sources[src][start:start + length] for src, start, length in ranges)
        yield name, checked(data, sha, name)


def extract(path, folder):
    with ZipFile(path) as archive:
        for name in archive.namelist():
            if not name.endswith('/'):
                save(folder, name, archive.read(name))


def zip_project(name, spec, members, warnings):
    records, tail, expected = spec
    stream = io.BytesIO()
    for entry, prefix, level in records:
        stream.write(base64.b64decode(prefix))
        data = members[entry]
        if level >= 0:
            encoder = zlib.compressobj(level, zlib.DEFLATED, -15)
            data = encoder.compress(data) + encoder.flush()
        stream.write(data)
    stream.write(base64.b64decode(tail))
    if digest(stream.getvalue()) != expected:
        # Different zlib builds may encode the same verified members differently.
        stream = io.BytesIO()
        with ZipFile(stream, 'w', ZIP_DEFLATED) as z:
            for entry, data in members.items():
                z.writestr(entry, data)
        warnings.add(name)
    with ZipFile(stream) as z:
        if sorted(z.namelist()) != sorted(members) or any(z.read(k) != v for k, v in members.items()):
            raise ValueError(name)
    return stream.getvalue()


def restore(out):
    old, wardrobe, dest = out / 'legacy', out / 'wardrobe', out / 'history'
    for sibling, script, folder, opts in [('handoff','restore_assets.py',old,['--extract']),
                                          ('wardrobe','restore.py',wardrobe,[])]:
        subprocess.run([sys.executable, str(ASSETS / sibling / script), '--output', str(folder), *opts], check=True)
    for name, sha in INDEX['metadata'].items():
        checked((ROOT / name).read_bytes(), sha, name)
    with ZipFile(io.BytesIO(bundle('media'))) as media:
        for name in media.namelist():
            save(dest, name, media.read(name))
    save(dest, 'HAFIZ-Hoodie-R9.mp4', (ASSETS / 'wardrobe/hood/HAFIZ-Hoodie-R9.mp4').read_bytes())
    themes = json.loads((ROOT / 'r8.json').read_text())
    for name in INDEX['files']:
        p = wardrobe / name
        if p.exists() and name not in themes:
            save(dest, name, p.read_bytes())
    refs = []
    for label in ('Wajah-Sumber-R7','Hoodie-Sumber-R9'):
        with ZipFile(wardrobe / f'HAFIZ-{label}.zip') as z:
            refs.append(z.read(next(n for n in z.namelist() if n.endswith('.blend'))))
    for name, data in unpack('masters', refs):
        save(dest, name, data)
    del refs
    with ZipFile(wardrobe / 'HAFIZ-Wajah-R7.zip') as z:
        refs = [z.read('models/' + actor + '.glb') for actor in ('Sky', 'Rose')]
    data = dict(unpack('models', refs))
    specs, pages = json.loads(data.pop('index'))
    warnings = set()
    for name, spec in {**specs, **themes}.items():
        if name in themes:
            with ZipFile(wardrobe / name) as z:
                members = {n: z.read(n) for n in z.namelist()}
        else:
            members = {n: data[name + '!' + n] for n, _, _ in spec[0]}
        save(dest, name, zip_project(name, spec, members, warnings))
    for name, (chunks, tail) in pages.items():
        output = io.BytesIO()
        for text, key, header in chunks:
            output.write(text.encode())
            if key in data:
                payload = data[key]
            elif '!' in key:
                path, member = key.split('!', 1)
                with ZipFile(target(dest, path)) as z:
                    payload = z.read(member)
            else:
                payload = target(dest, key).read_bytes()
            if header:
                payload = bytes.fromhex(header) + gzip.compress(payload, compresslevel=2, mtime=0)[10:]
            output.write(base64.b64encode(payload))
        output.write(tail.encode())
        html = output.getvalue()
        if digest(html) != INDEX['files'][name]:
            warnings.add(name)
        save(dest, name, html)
    for name, sha in INDEX['files'].items():
        if name not in warnings:
            checked(target(dest, name).read_bytes(), sha, name)
    print('Verified original files:', len(INDEX['files']) - len(warnings), '/', len(INDEX['files']))
    if warnings:
        print('Re-encoded with local zlib, different file hashes:', sorted(warnings))
    return dest, warnings


def workspace(dest, work):
    # Keep original sources archived and adapt the old sibling paths in working copies.
    with ZipFile(ROOT / 'scripts.zip') as z:
        for name in z.namelist():
            here = target(work, name).parent
            data = z.read(name)
            if name.endswith(('.mjs', '.js', '.py', '.cjs')):
                relative = Path(os.path.relpath(ASSETS.parent, here)).as_posix()
                data = data.replace(b'../hafiz-3d-studio/', (relative + '/').encode('utf8'))
            save(work, name, data)
    for label in ('Pria', 'Wanita'):
        extract(dest / f'HAFIZ-R4-{label}.zip', work / 'r4' / label)
    for folder, info in INDEX['workspace'].items():
        here = work / folder
        if 'source' in info:
            extract(dest / info['source'], here / 'source')
            for path in (here / 'source').glob('*.blend'):
                save(here, path.name, path.read_bytes())
        if 'project' in info:
            extract(dest / info['project'], here / 'project')
        for name in info.get('files', []):
            save(here, name, (dest / name).read_bytes())
    for theme in ['Pesisir', 'Tim', 'Rimba']:
        extract(dest / f'HAFIZ-{theme}-R8.zip', work / 'sets' / theme)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--output', type=Path, default=Path('hafiz-local-assets/full'))
    p.add_argument('--workspace', action='store_true', help='Extract editable sources and GLB folders')
    p.add_argument('--strict', action='store_true', help='Require identical compressed bytes too')
    args = p.parse_args()
    if args.output.exists() and any(args.output.iterdir()):
        p.error('Use a new or empty --output directory to avoid overwriting local work.')
    dest, changed = restore(args.output)
    if args.workspace:
        workspace(dest, args.output / 'work')
    if changed and args.strict:
        raise SystemExit('Strict verification failed. Check zlib version.')
    print('Ready:', args.output.resolve())
