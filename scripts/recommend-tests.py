"""Rank existing Node test suites by semantic similarity to a pull request."""

import os
from pathlib import Path
import re
import subprocess
import sys

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer


def git(*args):
    return subprocess.check_output(["git", *args], text=True, errors="replace")


def embeddings(model_dir, documents):
    tokenizer = Tokenizer.from_file(str(model_dir / "tokenizer.json"))
    tokenizer.enable_truncation(max_length=192)
    tokenizer.enable_padding()
    inputs = tokenizer.encode_batch(documents)
    arrays = {
        "input_ids": np.array([t.ids for t in inputs], dtype=np.int64),
        "attention_mask": np.array([t.attention_mask for t in inputs], dtype=np.int64),
        "token_type_ids": np.array([t.type_ids for t in inputs], dtype=np.int64),
    }
    session = ort.InferenceSession(str(model_dir / "model.onnx"), providers=["CPUExecutionProvider"])
    hidden = session.run(None, {i.name: arrays[i.name] for i in session.get_inputs()})[0]
    mask = arrays["attention_mask"][:, :, None]
    pooled = (hidden * mask).sum(axis=1) / mask.sum(axis=1).clip(min=1)
    return pooled / np.linalg.norm(pooled, axis=1, keepdims=True).clip(min=1e-8)


def main():
    base = sys.argv[2]
    paths = git("diff", "--name-only", base, "HEAD").splitlines()
    diff = git("diff", "-U0", base, "HEAD", "--", "src", "public", "practice", "scripts", "README.md")
    additions = [line[1:300] for line in diff.splitlines() if line.startswith("+") and not line.startswith("+++")]
    query = " ".join(paths)[:450] + " " + " ".join(additions)[:2000]
    suites = {}
    for path in sorted(Path("test").glob("*.test.js")):
        if not re.fullmatch(r"[a-zA-Z0-9_-]+\.test\.js", path.name) or path.is_symlink():
            continue
        titles = re.findall(r"""(?:test|it|describe)\(['"]([^'"]+)""", path.read_text()[:50000])
        suites[str(path)] = path.stem + " " + " ".join(titles)[:1600]
    if not suites:
        sys.exit("No test suites found")
    vectors = embeddings(Path(sys.argv[1]), [query, *suites.values()])
    scores = vectors[1:] @ vectors[0]
    ranking = sorted(zip(suites, scores), key=lambda pair: -pair[1])[:2]
    summary = "## MiniLM selected these test suites\n\n" + "\n".join(f"- `{path}`" for path, _ in ranking)
    print(summary, flush=True)
    if "GITHUB_STEP_SUMMARY" in os.environ:
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as log:
            print(summary, file=log)
    subprocess.run(["node", "--test", *(path for path, _ in ranking)], check=True)


if __name__ == "__main__":
    main()
