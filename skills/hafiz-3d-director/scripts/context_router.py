"""Offline task routing. No network, prompt history or model-specific token estimates."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = json.loads((ROOT / 'manifest.json').read_text(encoding='utf8'))
TOPICS = MANIFEST['topics']


def normalized(text):
    return ' ' + ' '.join(re.findall(r'[^\W_]+', text.casefold())) + ' '


def select(task, explicit=()):
    words = normalized(task)
    selected = {}

    def add(key):
        if key in selected:
            return
        selected[key] = TOPICS[key]
        for needed in selected[key]['needs']:
            add(needed)

    if not explicit:
        for key, item in TOPICS.items():
            if any(normalized(alias) in words for alias in [key] + item['keywords']):
                add(key)
    for key in explicit:
        add(key)
    if not selected:
        add('schema')
    return selected


def plan(task, explicit=()):
    selected = select(task, explicit)
    files = list(dict.fromkeys(item['file'] for item in selected.values()))
    return dict(topics=list(selected), files=files,
                examples=[e for item in selected.values() for e in item['examples']],
                characters=sum(len((ROOT / f).read_text(encoding='utf8')) for f in files))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('task', nargs='?', default='', help='Short task in Indonesian or English')
    parser.add_argument('--topics', nargs='+', default=[], choices=list(TOPICS), help='Override keywords, retain dependencies')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--read', action='store_true', help='Print just the selected references')
    mode.add_argument('--list', action='store_true', help='List topic names and reusable assets')
    mode.add_argument('--check', action='store_true', help='Verify all index paths and dependencies')
    args = parser.parse_args()
    if args.list:
        print('Topics:', ', '.join(TOPICS))
        print('Assets:', ', '.join(MANIFEST['assets']))
    elif args.check:
        catalog = plan('', list(TOPICS))
        for file in catalog['files'] + catalog['examples']:
            if not (ROOT / file).is_file():
                parser.error('Missing '+file)
        print(len(TOPICS), 'topics,', len(set(catalog['examples'])), 'examples')
    else:
        result = plan(args.task, args.topics)
        if args.read:
            for f in result['files']:
                print('#', f)
                print((ROOT / f).read_text(encoding='utf8'))
        else:
            print(json.dumps(result, ensure_ascii=False))
