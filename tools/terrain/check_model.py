"""Exercise all admitted secret words against the installed, offline model."""
from pathlib import Path
import json
import re
import unicodedata
from model import Scorer, REVISION, clue_points

root = Path(__file__).resolve().parents[2]
bank = root / "apps/web/src/games/turing-terrain/src/secrets.json"
scorer = Scorer(bank)
entries = json.loads(bank.read_text())
for rank, strength, expected in [
    (1, 95, 100), (2, 95, 95), (2, 60, 95), (2, 59, 90),
    (3, 60, 90), (5, 50, 90), (5, 49, 49), (6, 99, 89), (3, 99, 94),
]:
    assert clue_points(rank, strength) == expected, (rank, strength)
positive = []
for item in entries:
    routes = {}
    for clue in item["anchors"]:
        clue = unicodedata.normalize("NFKC", clue)
        assert all(re.fullmatch(r"[^\W_]+(?:[.’'-][^\W_]+)*\.?,?", piece) for piece in clue.split()), clue
        tokens = re.findall(r"\w+", clue.casefold())
        assert 1 <= len(clue.split()) <= 3 and len(clue) <= 64 and not set(tokens).intersection(item["forms"]), clue
        value = scorer.score(item["word"], clue)
        if value < 95:
            raise AssertionError((item["word"], clue, value))
        positive.append(value)
        routes[tuple(tokens)] = value
    ceiling = sorted(routes.values(), reverse=True)[1] // 5 * 5
    assert item["maxTarget"] == ceiling, (item["word"], routes, ceiling)
examples = [("harbour", phrase) for phrase in ("Mary Poppins", "electric toothbrush", "safe anchorage", "marina")]
for word, clue in examples:
    value = scorer.score(word, clue)
    print(f"{word} / {clue}: {value}")
    if clue == "electric toothbrush" and value >= 85:
        raise AssertionError("unrelated clue qualified")
print(f"{REVISION}: {len(entries)} nouns, {len(positive)} qualifying anchor clues, range {min(positive)}–{max(positive)}")
