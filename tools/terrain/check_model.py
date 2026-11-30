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
            score = json.load(response)['score']
            assert type(score) is int and 1 <= score <= 100
            scores[tokens] = score
    assert len(scores) >= 2, entry['word']
    print(json.dumps({'secret': entry['word'], 'scores': {' '.join(tokens): score for tokens, score in scores.items()}}))
