"""Exercise all admitted secret words against the installed, offline model."""
from pathlib import Path
import json
from model import Scorer, REVISION

root = Path(__file__).resolve().parents[2]
bank = root / "apps/web/src/games/turing-terrain/src/secrets.json"
scorer = Scorer(bank)
entries = json.loads(bank.read_text())
positive = []
for item in entries:
    for clue in item["anchors"]:
        value = scorer.score(item["word"], clue)
        if value < 95:
            raise AssertionError((item["word"], clue, value))
        positive.append(value)
examples = [("harbour", phrase) for phrase in ("Mary Poppins", "electric toothbrush", "safe anchorage", "marina")]
for word, clue in examples:
    value = scorer.score(word, clue)
    print(f"{word} / {clue}: {value}")
    if clue == "electric toothbrush" and value >= 85:
        raise AssertionError("unrelated clue qualified")
print(f"{REVISION}: {len(entries)} nouns, {len(positive)} qualifying anchor clues, range {min(positive)}–{max(positive)}")
