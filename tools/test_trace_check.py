import contextlib
import io
from unittest.mock import patch
import trace_check
import pathlib
import tempfile
import unittest

from trace_check import review_problems


class ReviewCheckTest(unittest.TestCase):
    def test_review_gate(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            rows = {"NN-8": ["NN-8", "", "", "", "done", "code", "test", ""]}
            self.assertEqual(review_problems(rows, root, {"NN-8"}), [])
            self.assertEqual(len(review_problems(rows, root, set())), 1)
            rows["NN-8"][7] = "`docs/slices/X-22.md`"
            self.assertEqual(len(review_problems(rows, root, set())), 1)
            note = root / "docs/slices/X-22.md"
            note.parent.mkdir(parents=True)
            note.write_text("Review: pending\n")
            self.assertEqual(len(review_problems(rows, root, set())), 1)
            note.write_text("Review: cleanup pending\n")
            self.assertEqual(len(review_problems(rows, root, set())), 1)
            note.write_text("Review: clean (reviewer, 2026-11-24)\n")
            self.assertEqual(review_problems(rows, root, set()), [])
            rows["NN-8"][7] += " docs/slices/other.md"
            self.assertEqual(len(review_problems(rows, root, set())), 1)
            (root / "docs/slices/other.md").write_text("Review: pending\n")
            self.assertEqual(review_problems(rows, root, set()), [])
            rows["NN-8"][4] = "in progress"
            self.assertEqual(review_problems(rows, root, {"NN-8"}), [])

    def test_main_enforces_review_gate(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            (root / "docs").mkdir()
            (root / "tools").mkdir()
            (root / "requirements.md").write_text("| NN-8 | requirement |\n")
            (root / "tools/trace_review_baseline.txt").write_text("")
            tracker = root / "docs/TRACEABILITY.md"
            tracker.write_text("| NN-8 | title | owner | lane | done | code | test | evidence |\n")
            with patch.object(trace_check, "ROOT", root), patch.object(trace_check, "SOURCES", ["requirements.md"]):
                with contextlib.redirect_stdout(io.StringIO()) as output:
                    self.assertEqual(trace_check.main(), 1)
                self.assertIn("done without a clean review line", output.getvalue())
                (root / "docs/slices").mkdir()
                (root / "docs/slices/X-22.md").write_text("Review: clean (reviewer, 2026-11-24)\n")
                tracker.write_text("| NN-8 | title | owner | lane | done | code | test | docs/slices/X-22.md |\n")
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(trace_check.main(), 0)


if __name__ == "__main__":
    unittest.main()
