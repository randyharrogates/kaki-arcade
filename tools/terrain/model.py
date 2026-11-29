"""Pinned model installation and offline Turing Terrain scoring, using JSON lines on stdio."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

MODEL = "sentence-transformers/all-MiniLM-L6-v2"
REVISION = "1110a243fdf4706b3f48f1d95db1a4f5529b4d41"
FILES = {
    "config.json": "953f9c0d463486b10a6871cc2fd59f223b2c70184f49815e7efbcab5d8908b41",
    "vocab.txt": "07eced375cec144d27c900241f3e339478dec958f92fddbc551f295c992038a3",
    "model.safetensors": "53aa51172d142c89d9012cce15ae4d6cc0ca6895895114379cacb4fab128d9db",
}
cache = Path.home() / ("Library/Caches" if sys.platform == "darwin" else ".cache")
directory = Path(os.environ.get("KAKI_TERRAIN_MODEL", cache / "kaki-arcade/turing-terrain" / REVISION))


def verify(path, digest):
    return path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == digest


def install():
    directory.mkdir(parents=True, exist_ok=True)
    for name, digest in FILES.items():
        target = directory / name
        if verify(target, digest):
            continue
        with tempfile.TemporaryDirectory(dir=directory) as staging:
            download = Path(staging) / name
            url = f"https://huggingface.co/{MODEL}/resolve/{REVISION}/{name}"
            subprocess.run(["curl", "-fLsS", "--retry", "2", url, "-o", str(download)], check=True)
            if not verify(download, digest):
                raise ValueError(f"Incorrect checksum for {name}")
            os.replace(download, target)


class Scorer:
    def __init__(self, bank):
        import torch
        from transformers import BertModel, BertTokenizerFast
        if not all(verify(directory / name, digest) for name, digest in FILES.items()):
            raise RuntimeError("Run python3 tools/terrain/model.py --install before playing.")
        torch.set_num_threads(min(2, os.cpu_count() or 1))
        self.torch = torch
        self.tokenizer = BertTokenizerFast(vocab_file=str(directory / "vocab.txt"), do_lower_case=True)
        self.model = BertModel.from_pretrained(str(directory), local_files_only=True).eval()
        entries = json.loads(Path(bank).read_text())
        words = list(dict.fromkeys(w for entry in entries for w in [entry["word"], *entry["anchors"]]))
        vectors = {}
        for start in range(0, len(words), 32):
            batch = words[start:start + 32]
            vectors.update(zip(batch, self.encode(batch)))
        self.bank_vectors = torch.stack([
            torch.stack([vectors[word] for word in [entry["word"], *entry["anchors"]]])
            for entry in entries
        ])
        self.word_indexes = {entry["word"]: index for index, entry in enumerate(entries)}

    def encode(self, phrases):
        with self.torch.inference_mode():
            tokens = self.tokenizer(phrases, padding=True, truncation=True, max_length=64, return_tensors="pt")
            hidden = self.model(**tokens).last_hidden_state
            mask = tokens["attention_mask"].unsqueeze(-1)
            return self.torch.nn.functional.normalize((hidden * mask).sum(1) / mask.sum(1), dim=1)

    def score(self, secret, clue):
        similarities = self.bank_vectors @ self.encode([clue])[0]
        evidence = self.torch.maximum(similarities[:, 0], 0.82 * similarities[:, 1:].amax(dim=1))
        value = evidence[self.word_indexes[secret]]
        rank = 1 + int((evidence > value).sum())
        strength = max(0, min(100, round(100 * (value.item() - 0.12) / 0.72)))
        return clue_points(rank, strength)


def clue_points(rank, strength):
    if rank == 1 and strength >= 95:
        return 100
    if rank <= 2 and strength >= 60:
        return max(95, min(99, strength))
    if rank <= 5 and strength >= 50:
        return max(90, min(94, strength))
    return min(89, strength)


def respond(data):
    print(json.dumps(data), flush=True)


if __name__ == "__main__":
    if sys.argv[1:] == ["--install"]:
        install()
    else:
        scorer = Scorer(sys.argv[1])
        respond({"ready": True, "revision": REVISION})
        for line in sys.stdin:
            record = json.loads(line)
            try:
                score = scorer.score(record["secret"], record["clue"])
                respond({"id": record["id"], "score": score})
            except (KeyError, TypeError, ValueError):
                respond({"id": record["id"], "error": "Invalid scoring request"})
