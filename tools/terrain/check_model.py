"""Audit reference clues against the live game endpoint. Run with the arcade up."""
import json
import re
import sys
import unicodedata
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[2]
bank = json.loads((root / 'apps/web/src/games/turing-terrain/src/secrets.json').read_text())
origin = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5150'
failures = []
for entry in bank:
    scores = {}
    for clue in entry['anchors']:
        clue = unicodedata.normalize('NFKC', clue)
        assert all(re.fullmatch(r"[^\W_]+(?:[.’'-][^\W_]+)*\.?,?", word) for word in clue.split()), clue
        tokens = tuple(re.findall(r'\w+', clue.casefold()))
        assert 1 <= len(clue.split()) <= 3 and len(clue) <= 64 and not set(tokens).intersection(entry['forms'])
        request = Request(origin + '/api/turing-terrain/score',
                          json.dumps({'secret': entry['word'], 'clue': clue}).encode(),
                          {'Content-Type': 'application/json'})
        with urlopen(request, timeout=12) as response:
            scores[tokens] = json.load(response)['score']
    if len(scores) < 2 or min(scores.values()) < 95 or sorted(scores.values(), reverse=True)[1] // 5 * 5 != entry['maxTarget']:
        failures.append((entry['word'], scores))
if failures:
    raise SystemExit(f'{len(failures)} secrets missed the existing reference-clue targets: {failures}')
print(f'Gemma verified {len(bank)} secrets.')
