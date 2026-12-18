"""Make a new deck from slides of existing decks, picked by the slide numbers the viewer shows.

    uv run tools/new_deck.py --list                                  # every deck, with its slide count
    uv run tools/new_deck.py --list monai-301                        # every slide in a deck, numbered
    uv run tools/new_deck.py my-talk monai-301:1-12,28-34            # a new deck from those slides
    uv run tools/new_deck.py my-talk monai-101:1-8 monai-401-b:5-9 --title "MONAI transforms"
    uv run tools/new_deck.py my-talk monai-301:1-12 --standalone     # an editable copy, with no recipe

A selection is DECK or DECK:SLIDES. SLIDES mixes ranges and single slides (1-5,9,12-14), and the new deck keeps the
order you list them in. DECK alone takes the whole deck. Every slide keeps its speaker notes.

By default this writes a recipe, library/recipes/<id>.yaml, with the slides as module pages, and generates
slides/<id>/index.tsx from it. The deck stays linked to the library: when a module is fixed, `uv run
tools/assemble.py` brings the fix into it. To change the selection later, edit the recipe and run the assembler.

With --standalone it writes only slides/<id>/index.tsx. Edit that file by hand or in the dev server's editor
(right-click a thumbnail to duplicate or delete it, drag to reorder, double-click text to edit it). It has no
recipe, so the assembler never overwrites it, and library fixes don't reach it.
"""

from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assemble import GENERATED, RECIPES, ROOT, SLIDES, Module, build, resolve  # noqa: E402

ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
# Recipe fields copied from the first source deck. They describe the deck on the landing page and in the first
# slide's speaker notes, so the new recipe asks you to check them.
BRIEF = ("audience", "outcome", "call_to_action", "prerequisites")


@dataclass
class Slide:
    deck: str  # source deck id
    number: int  # its slide number in that deck
    module: str  # module id, or "@cover" / "@agenda" / "@next"
    page: str
    title: str


def load_recipe(deck: str) -> dict:
    path = RECIPES / f"{deck}.yaml"
    if not path.exists():
        known = ", ".join(sorted(p.stem for p in RECIPES.glob("*.yaml")))
        raise SystemExit(f"no deck '{deck}' (no {path.relative_to(ROOT)}). Decks: {known}")
    return yaml.safe_load(path.read_text())


def slides_of(deck: str) -> tuple[dict, list[Slide]]:
    recipe = load_recipe(deck)
    order, modules = resolve(recipe, f"{deck}.yaml")
    titles = {mid: m.titles() for mid, m in modules.items()}
    out = []
    for mid, pages in order:
        for page in pages:
            title = GENERATED[mid][2] if mid.startswith("@") else titles[mid].get(page, page)
            out.append(Slide(deck, len(out) + 1, mid, page, title))
    return recipe, out


def parse_numbers(spec: str, total: int, deck: str) -> list[int]:
    nums: list[int] = []
    for part in spec.split(","):
        part = part.strip()
        m = re.fullmatch(r"(\d+)(?:-(\d+))?", part)
        if not m:
            raise SystemExit(f"{deck}: can't read '{part}' (use numbers and ranges, like 1-5,9,12-14)")
        a, b = int(m.group(1)), int(m.group(2) or m.group(1))
        if a > b:
            raise SystemExit(f"{deck}: range {part} runs backwards")
        if a < 1 or b > total:
            raise SystemExit(f"{deck}: has slides 1-{total}; '{part}' is outside that")
        nums += range(a, b + 1)
    return nums


def ranges(nums: list[int]) -> str:
    """[1, 2, 3, 7, 9, 10] -> '1-3,7,9-10'"""
    out, start, prev = [], None, None
    for n in nums + [None]:
        if start is not None and n == prev + 1:
            prev = n
            continue
        if start is not None:
            out.append(str(start) if start == prev else f"{start}-{prev}")
        start = prev = n
    return ",".join(out)


class _Dumper(yaml.SafeDumper):
    pass


def _str(dumper: yaml.SafeDumper, s: str):
    return dumper.represent_scalar("tag:yaml.org,2002:str", s, style="|" if "\n" in s else None)


_Dumper.add_representer(str, _str)


def dump(data: dict, flow: bool = False) -> str:
    """YAML for recipe fields; `flow` writes short nested lists and mappings on one line, like the shipped recipes."""
    return yaml.dump(data, Dumper=_Dumper, sort_keys=False, allow_unicode=True, width=118,
                     default_flow_style=None if flow else False)


def list_decks() -> None:
    rows = []
    for path in sorted(RECIPES.glob("*.yaml")):
        recipe, slides = slides_of(path.stem)
        rows.append((path.stem, len(slides), recipe["title"]))
    w = max(len(r[0]) for r in rows)
    for deck, n, title in rows:
        print(f"  {deck:<{w}}  {n:>3} slides  {title}")
    print("\nList a deck's slides: uv run tools/new_deck.py --list <deck>")


def list_slides(deck: str) -> None:
    recipe, slides = slides_of(deck)
    print(f"{deck}: {recipe['title']} ({len(slides)} slides)\n")
    wm = max(len(s.module) for s in slides)
    wp = max(len(s.page) for s in slides)
    print(f"  {'#':>3}  {'module':<{wm}}  {'page':<{wp}}  title (from the speaker notes)")
    last = None
    for s in slides:
        if last and s.module != last:
            print()
        last = s.module
        print(f"  {s.number:>3}  {s.module:<{wm}}  {s.page:<{wp}}  {s.title}")


def select(specs: list[str]) -> tuple[list[Slide], dict[str, dict], list[str]]:
    """The chosen slides in order, each source deck's recipe, and warnings."""
    chosen: list[Slide] = []
    recipes: dict[str, dict] = {}
    warnings: list[str] = []
    seen: dict[str, Slide] = {}
    for spec in specs:
        deck, _, nums = spec.partition(":")
        recipe, slides = slides_of(deck)
        recipes[deck] = recipe
        picked = parse_numbers(nums, len(slides), deck) if nums else [s.number for s in slides]
        for n in picked:
            s = slides[n - 1]
            if s.page in seen:
                first = seen[s.page]
                what = f"a second {GENERATED[s.module][2].lower()} slide" if s.module.startswith("@") else "a repeat"
                warnings.append(f"skipped {deck} slide {n} ({s.title}): {what}; "
                                f"the deck already has {first.deck} slide {first.number}")
                continue
            seen[s.page] = s
            chosen.append(s)
    if not chosen:
        raise SystemExit("no slides selected")
    return chosen, recipes, warnings


def make_recipe(new_id: str, title: str, specs: list[str], chosen: list[Slide], recipes: dict[str, dict],
                standalone: bool) -> tuple[dict, str]:
    """The recipe as data (for the assembler) and as commented YAML (for the file)."""
    first = recipes[chosen[0].deck]
    today = datetime.now(timezone.utc)
    recipe: dict = {
        "id": new_id,
        "title": title,
        "created": today.strftime("%Y-%m-%dT%H:%M:%S.000Z"),
        "level": "custom",
    }
    brief = {k: first[k] for k in BRIEF if first.get(k)}
    recipe.update(brief)
    if first.get("chapter_numbers") is False:
        recipe["chapter_numbers"] = False
    blocks = {}
    for s in chosen:  # the cover, agenda and next-step blocks come from the deck each page was taken from
        if s.module.startswith("@"):
            block = GENERATED[s.module][1]
            blocks[block] = recipes[s.deck][block]
    recipe.update(blocks)
    if "next" in blocks:  # the next-step page shows the outcome and call to action
        for k in ("outcome", "call_to_action"):
            recipe.setdefault(k, recipes[next(s.deck for s in chosen if s.module == "@next")].get(k, ""))

    # Group consecutive pages of one module into one entry; a whole module is written as just its id.
    groups: list[tuple[str, list[Slide]]] = []
    for s in chosen:
        if groups and groups[-1][0] == s.module and not s.module.startswith("@"):
            groups[-1][1].append(s)
        else:
            groups.append((s.module, [s]))
    entries, lines = [], []
    for mid, ss in groups:
        decks = dict.fromkeys(s.deck for s in ss)
        where = "; ".join(f"{d} slide{'s' if len([s for s in ss if s.deck == d]) > 1 else ''} "
                          f"{ranges([s.number for s in ss if s.deck == d])}" for d in decks)
        pages = [s.page for s in ss]
        if mid.startswith("@"):
            entries.append(mid)
            lines.append((f'"{mid}"', where))
            continue
        if pages == list(Module.load(mid).meta["pages"]):
            entries.append(mid)
            lines.append((mid, where))
        else:
            entries.append({mid: pages})
            lines.append((f"{mid}: [{', '.join(pages)}]", where))
    recipe["modules"] = entries
    notes = {}
    for s in chosen:
        override = (recipes[s.deck].get("notes") or {}).get(s.page)
        if override:
            notes[s.page] = override
    if notes:
        recipe["notes"] = notes

    if standalone:
        return recipe, ""
    w = min(max(len(x) for x, _ in lines), 40)
    src = " ".join(specs)
    text = [
        f"# {title}: made by tools/new_deck.py on {today:%Y-%m-%d} from {src}.\n",
        "# To add, drop or reorder pages, edit `modules` below, then run:\n",
        f"#   uv run tools/assemble.py library/recipes/{new_id}.yaml\n",
        "# `uv run tools/new_deck.py --list <deck>` lists every deck's slides with their module and page names.\n",
        dump({k: recipe[k] for k in ("id", "title", "created", "level")}),
    ]
    text.append(f"# Copied from {chosen[0].deck}. These appear on the landing page and in the first slide's speaker\n"
                "# notes, so check they fit your selection. Add `length: about 20 minutes` to show the length too.\n")
    text.append(dump(brief) if brief else "")
    if recipe.get("chapter_numbers") is False:
        text.append(dump({"chapter_numbers": False}))
    for k in ("cover", "agenda", "next"):
        if k in blocks:
            if k == "agenda":
                text.append("# The agenda lists the source deck's parts. Update its rows to match your selection.\n")
            text.append(dump({k: blocks[k]}, flow=True))
    text.append("modules:\n")
    for item, where in lines:
        text.append(f"  - {item:<{w}}  # {where}\n")
    if notes:
        text.append("# Speaker notes the source deck replaced for these pages.\n")
        text.append(dump({"notes": notes}))
    return recipe, "".join(text)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?", help="the new deck's id, in kebab-case (e.g. my-talk)")
    ap.add_argument("slides", nargs="*", help="DECK or DECK:SLIDES, e.g. monai-301:1-12,28-34 (one or more)")
    ap.add_argument("--list", nargs="?", const="", metavar="DECK", help="list decks, or one deck's slides, and exit")
    ap.add_argument("--title", help="the new deck's title (default: the first source deck's title + '(custom)')")
    ap.add_argument("--standalone", action="store_true", help="write an editable deck file with no recipe")
    ap.add_argument("--force", action="store_true", help="replace an existing deck with this id")
    args = ap.parse_args()

    if args.list is not None:
        if args.id:
            raise SystemExit("--list takes only a deck id")
        list_slides(args.list) if args.list else list_decks()
        return 0
    if not args.id or not args.slides:
        ap.error("give a new deck id and at least one DECK or DECK:SLIDES (or --list)")
    if not ID_RE.fullmatch(args.id):
        raise SystemExit(f"'{args.id}' isn't a kebab-case id (lowercase letters, digits and single hyphens)")
    recipe_path = RECIPES / f"{args.id}.yaml"
    deck_path = SLIDES / args.id / "index.tsx"
    if not args.force:
        for p in (recipe_path, deck_path):
            if p.exists():
                raise SystemExit(f"{p.relative_to(ROOT)} already exists (pick another id, or pass --force)")
    if args.standalone and recipe_path.exists():
        raise SystemExit(f"{recipe_path.relative_to(ROOT)} exists, and the assembler would overwrite a standalone "
                         "deck with that id. Pick another id.")

    chosen, recipes, warnings = select(args.slides)
    title = args.title or f"{recipes[chosen[0].deck]['title']} (custom)"
    recipe, text = make_recipe(args.id, title, args.slides, chosen, recipes, args.standalone)
    for w in warnings:
        print(f"note: {w}")

    if args.standalone:
        origin = (
            f"Made by tools/new_deck.py on {recipe['created'][:10]} from {' '.join(args.slides)}.\n"
            "This deck has no recipe, so tools/assemble.py never overwrites it and fixes to the library don't reach it.\n"
            "Edit it by hand or in the dev server's editor."
        )
        _, deck = build(recipe, f"{args.id} (standalone)", origin=origin)
    else:
        _, deck = build(recipe, f"{args.id}.yaml")  # check it builds before writing anything
        recipe_path.write_text(text)
        print(f"wrote {recipe_path.relative_to(ROOT)}")
    deck_path.parent.mkdir(parents=True, exist_ok=True)
    deck_path.write_text(deck)
    print(f"wrote {deck_path.relative_to(ROOT)} ({len(chosen)} slides)")
    print(f"\nOpen it: npm run dev, then http://localhost:5173/s/{args.id}")
    if not args.standalone:
        print(f"Change the selection: edit {recipe_path.relative_to(ROOT)}, then run "
              f"uv run tools/assemble.py {recipe_path.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
