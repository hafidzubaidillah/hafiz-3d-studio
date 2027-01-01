"""Rebuild the R7–R9 character archives using only Python's standard library."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf8'))

def verify(data, entry):
    if len(data) != entry.get('size', len(data)) or hashlib.sha256(data).hexdigest() != entry['sha256']:
        raise ValueError('Checksum mismatch: ' + entry.get('path', entry['sha256']))
    return data

def read(entry):
    return verify((ROOT / entry['path']).read_bytes(), entry)

def save(path, data):
    path.parent.mkdir(exist_ok=True, parents=True)
    if path.exists():
        if path.read_bytes() != data:
            raise FileExistsError(f'Existing file differs: {path}. Choose a new --output.')
        return
    with path.open('xb') as stream:
        stream.write(data)

def restore(out):
    for extra in manifest['extras']:
        read(extra)
    for archive in manifest['archives']:
        data = verify(b''.join(map(read, archive['parts'])), archive)
        dest = out / Path(archive['path']).name
        save(dest, data)
        with ZipFile(dest) as bundle:
            if bundle.testzip():
                raise ValueError(dest)
        print('OK', dest)
    with ZipFile(out / 'HAFIZ-Wajah-R7.zip') as base, ZipFile(ROOT / 'sets/R8-data.zip') as delta:
        for theme in ('Pesisir', 'Tim', 'Rimba'):
            entries = {'project.json': delta.read(theme + '/project.json')}
            for name in ('Sky.glb', 'Rose.glb'):
                key = theme + '/' + name
                info = manifest['models'][key]
                shared = base.read('models/' + name)[info['offset']:]
                data = delta.read(key + '.head') + shared + delta.read(key + '.tail')
                entries['models/' + name] = verify(data, info)
            dest = out / ('HAFIZ-' + theme + '-R8.zip')
            if not dest.exists():
                with ZipFile(dest, 'x', ZIP_DEFLATED) as bundle:
                    for name, data in entries.items():
                        bundle.writestr(name, data)
            with ZipFile(dest) as bundle:
                if sorted(bundle.namelist()) != sorted(entries) or any(bundle.read(k) != v for k, v in entries.items()):
                    raise ValueError(dest)
            print('OK', dest)
    save(out / 'HAFIZ-Sumber-R8.zip', (ROOT / 'sets/HAFIZ-Sumber-R8.zip').read_bytes())

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=Path('hafiz-local-assets/wardrobe'))
    restore(parser.parse_args().output)
