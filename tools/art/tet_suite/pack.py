#!/usr/bin/env python3
"""Draw the Tết suite's pictures, pack them as lossless WebP and write their records (WI-20261224-01 AC-FE-14).

Usage: .venv-art/bin/python tools/art/tet_suite/pack.py props|anim|ui|scenes|stands ...
Needs Google Chrome and `pnpm install`. Then run tools/art/tet_suite_check.py on the same groups.
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import tet_suite_check as tc  # noqa: E402

PLATE = "no plate: an original drawing made in code; the approved boards were a style reference only, not traced"


def pack(group: str) -> None:
    with tempfile.TemporaryDirectory() as td:
        run = subprocess.run(["node", str(tc.CODE / "export.mjs"), group, td], cwd=tc.REPO, check=True, stdout=subprocess.PIPE, text=True)
        for d in json.loads(run.stdout):
            out, png = tc.REPO / d["file"], Path(d["png"])
            out.parent.mkdir(parents=True, exist_ok=True)
            Image.open(png).convert("RGBA").save(out, "WEBP", lossless=True, method=6)
            rec = {"file": out.name, "route": tc.ROUTE, "artboard": f"tools/art/tet_suite/assets.js, group {group}",
                   "export_sha256": tc.sha(png), "date": date.today().isoformat(), "file_sha256": tc.sha(out),
                   "code_sha256": tc.code_sha(), "plate": PLATE}
            if out.stem.startswith("street-"):
                rec["also_uses"] = "bg/s1/far-sky.webp, far-roofs.webp and mid.webp, tinted (their own records are in bg/s1)"
            pf = out.parent / "provenance.json"
            files = json.loads(pf.read_text(encoding="utf-8"))["files"] if pf.is_file() else []
            files = sorted([e for e in files if e["file"] != out.name] + [rec], key=lambda e: e["file"])
            pf.write_text(json.dumps({"files": files}, indent=1) + "\n", encoding="utf-8")
    if group == "anim":
        pj = tc.REPO / tc.NY / "anim/parts.json"
        parts = json.loads(pj.read_text(encoding="utf-8")) | {k: [v] for k, v in tc.PASSES.items()}
        pj.write_text(json.dumps(parts, indent=1, sort_keys=True) + "\n", encoding="utf-8")


if __name__ == "__main__":
    if not sys.argv[1:] or set(sys.argv[1:]) - set(tc.SUITE):
        sys.exit(__doc__)
    for g in sys.argv[1:]:
        pack(g)
