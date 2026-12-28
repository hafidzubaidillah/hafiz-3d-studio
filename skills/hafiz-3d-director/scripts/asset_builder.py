"""Extract a reusable object and its local tracks from bundled examples."""
import argparse
import json
import re
from pathlib import Path
from context_router import ROOT, MANIFEST


def descendants(obj):
    yield obj
    for child in obj.get('children', []):
        yield from descendants(child)


def build(name, prefix, origin=None):
    if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]{0,31}', prefix):
        raise ValueError('Use a short alphanumeric prefix starting with a letter')
    item = MANIFEST['assets'][name]
    scene = json.loads((ROOT / item['example']).read_text(encoding='utf8'))
    obj = next(row for row in scene['objects'] if row.get('id') == item['root'])
    ids = {}
    for node in descendants(obj):
        if 'id' in node:
            old = node['id']
            ids[old] = node['id'] = prefix + '_' + old
    tracks = []
    for track in scene.get('tracks', []):
        old = track['target']
        if old in ids:
            track['target'] = ids[old]
            tracks.append(track)
    if origin is not None:
        if len(origin) != 3 or not all(-1000 <= x <= 1000 for x in origin):
            raise ValueError('Invalid origin')
        delta = [x-y for x,y in zip(origin, obj.get('position',[0,0,0]))]
        obj['position'] = origin
        for track in tracks:
            if track['target'] == obj['id'] and track['property'] == 'position':
                for k in track['keys']:
                    k['value'] = [x+y for x,y in zip(k['value'],delta)]
    return dict(objects=[obj], tracks=tracks)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name', choices=list(MANIFEST['assets']))
    parser.add_argument('prefix')
    parser.add_argument('output', type=Path)
    parser.add_argument('--origin', nargs=3, type=float)
    args = parser.parse_args()
    try:
        data = build(args.name, args.prefix, args.origin)
        with args.output.open('x', encoding='utf8') as out:
            json.dump(data, out, ensure_ascii=False, allow_nan=False)
        print(data['objects'][0]['id'], len(data['tracks']), 'tracks')
    except (OSError, ValueError) as error:
        parser.error(str(error))
