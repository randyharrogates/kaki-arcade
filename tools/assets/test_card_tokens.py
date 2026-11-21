"""TR-055: extracting the card palette must preserve every renderer input."""
import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('card_tokens', ROOT / 'tools/blender/card_tokens.py')
CARDS = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CARDS)


class CardTokenTests(unittest.TestCase):
    def test_palette_and_job_input(self):
        source = 'packages/ui/src/card-tokens.ts'
        self.assertEqual(CARDS.TOKENS, {
            'colour': '#B5371F', 'from': '#FFFFFF', 'to': '#F3EEE3',
            'spades': '#22201B', 'hearts': '#D9483B', 'diamonds': '#2F7FD6',
            'clubs': '#2E9A5B', 'stripe': '#C15743',
        })
        self.assertEqual(CARDS.read_tokens(ROOT / source), CARDS.TOKENS)
        pipeline = json.loads((ROOT / 'assets/src/pipeline.json').read_text())
        job = next(job for job in pipeline['renders'] if job['id'] == 'cards')
        self.assertIn(source, job['extraInputs'])
        self.assertNotIn('packages/ui/src/themes.ts', job['extraInputs'])
