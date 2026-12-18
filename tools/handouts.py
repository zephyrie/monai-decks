#!/usr/bin/env python3
"""Write the plain-text handouts in docs/handouts/ from the slides they copy, or check that they still match.

    uv run tools/handouts.py           # rewrite the handouts from library/modules
    uv run tools/handouts.py --check   # exit 1 if a handout no longer matches its slide (tools/build_site.py runs this)

Each handout is the code window with a given title on a module page, so editing the slide and rerunning this keeps
the two the same. docs/handouts/README.md is written by hand and becomes the site's handouts/ page.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODULES = ROOT / "library" / "modules"
OUT = ROOT / "docs" / "handouts"

# file name: (module, code-window title, text put before the slide's text)
HANDOUTS = {
    "spleen-prompt-card.txt": ("agent-volume", "prompt card: spleen CT preprocessing (example)", ""),
    "spleen-prompt-card-blanks.txt": ("agent-volume", "prompt card: spleen CT, decisions left blank", ""),
    "AGENTS.example.md": (
        "agent-volume",
        "AGENTS.md (example excerpt)",
        "<!-- Example AGENTS.md from 401 Volume F of the MONAI decks. Adapt the rules to your project. -->\n\n",
    ),
}


def code_window(src: str, title: str) -> str:
    """The template literal in code={`...`} that follows title="<title>", unescaped."""
    at = src.find(f'title="{title}"')
    if at < 0:
        raise SystemExit(f'handouts: no code window titled "{title}"')
    start = src.find("code={`", at)
    if start < 0:
        raise SystemExit(f'handouts: no code={{`...`}} after "{title}"')
    i, out = start + len("code={`"), []
    while True:
        ch = src[i]
        if ch == "\\":
            out.append(src[i + 1])
            i += 2
            continue
        if ch == "`":
            break
        out.append(ch)
        i += 1
    return "".join(out).lstrip("\n")


def render() -> dict[str, str]:
    texts = {}
    for name, (module, title, head) in HANDOUTS.items():
        src = (MODULES / module / "module.tsx").read_text()
        texts[name] = head + code_window(src, title)
    return texts


def stale() -> list[str]:
    """Handouts that are missing or differ from their slides."""
    return [n for n, t in render().items() if not (OUT / n).exists() or (OUT / n).read_text() != t]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="don't write; exit 1 if a handout is out of date")
    args = ap.parse_args()
    if args.check:
        bad = stale()
        for n in bad:
            print(f"out of date: docs/handouts/{n} (run uv run tools/handouts.py)")
        return 1 if bad else 0
    OUT.mkdir(parents=True, exist_ok=True)
    for n, t in render().items():
        (OUT / n).write_text(t)
        print(f"wrote docs/handouts/{n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
