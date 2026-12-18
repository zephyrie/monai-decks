"""Build decks from recipes: kit + the modules (or pages) a recipe lists -> slides/<id>/index.tsx.

    uv run tools/assemble.py                         # every recipe in library/recipes/
    uv run tools/assemble.py library/recipes/monai-301.yaml
    uv run tools/assemble.py --check                 # fail if any generated deck is out of date (CI)

A recipe lists modules in order. Each entry is a module id (all its pages), `id: [PageA, PageB]` (those pages, in
that order), or `id: N` (its first N pages). A module may appear more than once; its code is pasted once, at its
first appearance. Picking pages pastes those pages plus only the helpers they use. A module's `variants` (alternate
pages, such as a divider listing fewer topics) are used only when a recipe names them.

Three entries generate pages from the recipe itself: "@cover" (from its `cover` block), "@agenda" (`agenda`) and
"@next" (`next`, plus the recipe's `outcome` and `call_to_action`). A recipe's `notes` block replaces the speaker
notes of named pages for that deck, and `chapter_numbers: false` drops the "03 · " prefix from footer chapter labels.
A `chapters` block ({Page: "Label"}) sets the footer chapter label from that page on, for this deck only.

Generated decks are ordinary open-slide decks. Don't edit them: change kit/monai-kit.tsx or
library/modules/<id>/module.tsx and run this again.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from deckparts import (  # noqa: E402
    NOTES_CLOSE,
    NOTES_OPEN,
    Chunk,
    chunk_refs,
    parse_import,
    parse_module_notes,
    references,
    render_named_import,
    scan,
    spec_name,
)

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / "kit" / "monai-kit.tsx"
COURSE_LAYER = ROOT / "kit" / "course-layer.tsx"
MODULES = ROOT / "library" / "modules"
RECIPES = ROOT / "library" / "recipes"
SLIDES = ROOT / "slides"
BAR = "// " + "═" * 76 + "\n"


def banner(title: str) -> str:
    return f"{BAR}// {title}\n{BAR}\n"


@dataclass
class Source:
    """A kit or module file, scanned into chunks with real references."""

    path: Path
    chunks: list[Chunk]
    refs: list[set[str]]
    imports: list[Chunk]
    notes: dict[str, tuple[str, str]]

    @classmethod
    def load(cls, path: Path) -> Source:
        text = path.read_text()
        chunks = scan(text)
        refs = chunk_refs(chunks, references(path))
        notes: dict[str, tuple[str, str]] = {}
        if NOTES_OPEN in text:
            _, notes = parse_module_notes(text)
        keep_c, keep_r = [], []
        in_notes = False
        for c, r in zip(chunks, refs):
            if c.kind == "comment" and c.text.strip() == NOTES_OPEN:
                in_notes = True
            if not in_notes:
                keep_c.append(c)
                keep_r.append(r)
            if c.kind == "comment" and c.text.strip() == NOTES_CLOSE:
                in_notes = False
        # The file's own header doc comment isn't pasted.
        if keep_c and keep_c[0].kind == "comment" and keep_c[0].text.startswith("/**"):
            keep_c, keep_r = keep_c[1:], keep_r[1:]
        imports = [c for c in keep_c if c.kind == "import"]
        return cls(path, keep_c, keep_r, imports, notes)

    def body(self) -> list[tuple[Chunk, set[str]]]:
        return [(c, r) for c, r in zip(self.chunks, self.refs) if c.kind != "import"]


@dataclass
class Module:
    id: str
    meta: dict
    path: Path
    _src: Source | None = None

    @classmethod
    def load(cls, mid: str) -> Module:
        d = MODULES / mid
        if not d.is_dir():
            raise SystemExit(f"unknown module '{mid}' (no {d.relative_to(ROOT)}/)")
        meta = yaml.safe_load((d / "module.yaml").read_text())
        return cls(mid, meta, d / "module.tsx")

    @property
    def src(self) -> Source:
        """The scanned module file (runs the Babel reference pass, so it's loaded only when code is needed)."""
        if self._src is None:
            self._src = Source.load(self.path)
        return self._src

    def titles(self) -> dict[str, str]:
        """Each page's notes title (the `// Title` line above its notes entry), without scanning the code."""
        text = self.path.read_text()
        return {p: t for p, (t, _) in parse_module_notes(text)[1].items()} if NOTES_OPEN in text else {}

    def select(self, pages: list[str], support: list[Module]) -> dict[str, list[Chunk]]:
        """The chunks these pages need (the pages, the helpers they use, attach statements), keyed by the module they
        come from: this one, or one of the support modules it requires."""
        bodies = [(self, self.src.body())] + [(s, s.src.body()) for s in support]
        pool: dict[str, tuple[Chunk, set[str]]] = {}
        for _, body in bodies:
            for c, r in body:
                if c.kind == "decl":
                    pool.setdefault(c.name, (c, r))
        attaches = [(c, r) for _, body in bodies for c, r in body if c.kind == "attach"]
        all_pages = set(self.meta["pages"]) | set(self.meta.get("variants") or [])
        want: set[str] = set()
        stack = list(pages)
        while stack:
            n = stack.pop()
            if n in want or n not in pool:
                continue
            want.add(n)
            stack += [x for x in pool[n][1] if x in pool and x not in all_pages]
            for a, ar in attaches:  # an attach statement (Page.transition = x) can pull in x
                if a.name == n:
                    stack += [x for x in ar if x in pool and x not in all_pages]
        return {m.id: [c for c, _ in body if c.kind in ("decl", "attach") and c.name in want] for m, body in bodies}

    def used_imports(self, chosen: list[Chunk]) -> list[Chunk]:
        names = set()
        idx = {id(c): r for c, r in zip(self.src.chunks, self.src.refs)}
        for c in chosen:
            names |= idx[id(c)]
        return [c for c in self.src.imports if parse_import(c.text)[0] == "named" or parse_import(c.text)[2][0] in names]


def parse_entries(recipe: dict) -> list[tuple[str, list[str] | int | None]]:
    out = []
    for e in recipe["modules"]:
        if isinstance(e, str):
            out.append((e, None))
        elif isinstance(e, dict) and len(e) == 1:
            (mid, sel), = e.items()
            out.append((mid, sel))
        else:
            raise SystemExit(f"bad recipe entry: {e!r}")
    return out


def assemble(recipe_path: Path) -> tuple[Path, str]:
    return build(yaml.safe_load(recipe_path.read_text()), recipe_path.name)


def resolve(recipe: dict, name: str) -> tuple[list[tuple[str, list[str]]], dict[str, Module]]:
    """A recipe's pages in deck order, as (module id or "@entry", pages), and the modules they come from."""
    modules: dict[str, Module] = {}
    order: list[tuple[str, list[str]]] = []  # (module id, pages) in deck order
    for mid, sel in parse_entries(recipe):
        if mid.startswith("@"):
            if mid not in GENERATED:
                raise SystemExit(f"{name}: unknown generated page {mid} (use {', '.join(GENERATED)})")
            block = GENERATED[mid][1]
            if not recipe.get(block):
                raise SystemExit(f"{name}: {mid} needs a '{block}' block")
            order.append((mid, [GENERATED[mid][0]]))
            continue
        mod = modules.get(mid) or Module.load(mid)
        modules[mid] = mod
        pages = mod.meta["pages"]
        if sel is None:
            picked = list(pages)
        elif isinstance(sel, int):
            picked = pages[:sel]
        else:
            allowed = pages + (mod.meta.get("variants") or [])
            bad = [p for p in sel if p not in allowed]
            if bad:
                raise SystemExit(f"{name}: {mid} has no page(s) {bad}; it has {allowed}")
            picked = list(sel)
        order.append((mid, picked))
    return order, modules


def build(recipe: dict, name: str, origin: str | None = None) -> tuple[Path, str]:
    """The deck file for a recipe. `name` labels errors; `origin` replaces the "GENERATED" header lines."""
    for key in ("id", "title", "created", "modules"):
        if key not in recipe:
            raise SystemExit(f"{name}: missing '{key}'")
    rid = recipe["id"]
    kit = Source.load(KIT)
    order, modules = resolve(recipe, name)
    deck_pages = [p for _, ps in order for p in ps]
    dupes = sorted({p for p in deck_pages if deck_pages.count(p) > 1})
    if dupes:
        raise SystemExit(f"{name}: pages appear more than once: {dupes}")

    # Code per module: union of its picks, pasted once at its first appearance. Support modules (shared helpers a
    # module requires) are pasted just before the first module that needs them, with only the helpers used.
    picks: dict[str, list[str]] = {}
    for mid, ps in order:
        if not mid.startswith("@"):
            picks.setdefault(mid, []).extend(ps)
    support: dict[str, Module] = {}
    chosen: dict[str, list[Chunk]] = {}
    emit: list[str] = []
    for mid in dict.fromkeys(m for m, _ in order if not m.startswith("@")):
        mod = modules[mid]
        sups = [support.setdefault(r, Module.load(r)) for r in mod.meta.get("requires") or []]
        got = mod.select(picks[mid], sups)
        for sup in sups:
            if not got[sup.id]:
                continue
            if sup.id not in chosen:
                emit.append(sup.id)
                chosen[sup.id] = []
            have = {id(c) for c in chosen[sup.id]} | {id(c) for c in got[sup.id]}
            chosen[sup.id] = [c for c, _ in sup.src.body() if id(c) in have]
        emit.append(mid)
        chosen[mid] = got[mid]
    every = {**modules, **support}
    sections: list[tuple[Module, list[Chunk]]] = [(every[m], chosen[m]) for m in emit]

    # The course layer comes after the kit when any pasted module needs it.
    kits = [("kit", kit)]
    if any("course" in (m.meta.get("layers") or []) for m, _ in sections):
        kits.append(("course layer", Source.load(COURSE_LAYER)))

    # Every top-level name must be unique across the kits and the pasted modules.
    seen: dict[str, str] = {}
    for label, k in kits:
        for c, _ in k.body():
            if c.kind == "decl":
                if c.name in seen:
                    raise SystemExit(f"'{c.name}' is defined in both {seen[c.name]} and {label}")
                seen[c.name] = label
    for mod, chunks in sections:
        for c in chunks:
            if c.kind == "decl":
                if c.name in seen:
                    raise SystemExit(f"{name}: '{c.name}' is defined in both {seen[c.name]} and {mod.id}")
                seen[c.name] = mod.id
    for mid, ps in order:
        if mid.startswith("@") and ps[0] in seen:
            raise SystemExit(f"{name}: generated page {ps[0]} clashes with {seen[ps[0]]}")

    # Imports: merge named imports per source; keep each default import once.
    named: dict[str, list[str]] = {}
    defaults: dict[str, str] = {}
    default_lines: list[str] = []
    for imps in [k.imports for _, k in kits] + [mod.used_imports(ch) for mod, ch in sections]:
        for c in imps:
            kind, source, specs = parse_import(c.text)
            if kind == "named":
                named.setdefault(source, []).extend(s for s in specs if spec_name(s) not in {spec_name(x) for x in named.get(source, [])})
            else:
                local = specs[0]
                if local in defaults and defaults[local] != source:
                    raise SystemExit(f"import name '{local}' points at both {defaults[local]} and {source}")
                if local not in defaults:
                    defaults[local] = source
                    default_lines.append(c.text.strip() + "\n")

    out: list[str] = []
    out.append("/**\n")
    out.append(f" * {recipe['title']}\n")
    out.append(" *\n")
    for key, label in (("level", "Level"), ("audience", "Audience"), ("outcome", "Outcome"), ("call_to_action", "Call to action")):
        if recipe.get(key):
            out.append(f" * {label}: {recipe[key]}\n")
    out.append(" *\n")
    if origin is None:
        out.append(f" * GENERATED by tools/assemble.py from library/recipes/{name}. Don't edit this file:\n")
        out.append(" * change kit/monai-kit.tsx or library/modules/<id>/module.tsx, then run `uv run tools/assemble.py`.\n")
    else:
        out += [f" * {line}\n".replace(" \n", "\n") for line in origin.splitlines()]
    out.append(" */\n")
    for source in sorted(named, key=lambda s: (s != "@open-slide/core", s)):
        out.append(render_named_import(source, named[source]))
    out.append("\n")
    out += default_lines
    out.append("\n")
    for label, k in kits:
        if label != "kit":
            out.append(banner(f"{label.capitalize()} ({k.path.relative_to(ROOT)})"))
        out.append("".join(c.full for c, _ in k.body()).strip("\n") + "\n\n")
    for mod, chunks in sections:
        out.append(banner(f"Module {mod.id}: {mod.meta['title']}"))
        out.append("\n".join(c.full.rstrip("\n") + "\n" for c in chunks))
        out.append("\n")
    generated = [m for m, _ in order if m.startswith("@")]
    if generated:
        out.append(banner("Generated pages (from the recipe)"))
        out.append("\n".join(generated_page(m, recipe) for m in generated))
        out.append("\n")
    out.append(banner("Deck"))
    # Footer chapter labels: kit Footer drops the "03 · " prefix when this is false (recipe `chapter_numbers`).
    out.append(f"const DECK_CHAPTER_NUMBERS = {'false' if recipe.get('chapter_numbers') is False else 'true'};\n\n")
    # Footer chapter labels for this deck (recipe `chapters`): a page named there starts a chapter, and the label
    # holds until the next named page. null hands the footer back to each page's own label.
    chapters = recipe.get("chapters") or {}
    unknown = sorted(set(chapters) - set(deck_pages))
    if unknown:
        raise SystemExit(f"{name}: chapters for pages not in the deck: {unknown}")
    labels, cur = [], None
    for p in deck_pages:
        if p in chapters:
            cur = chapters[p]
        labels.append("null" if cur is None else ts_str(str(cur)))
    out.append("const DECK_CHAPTERS: (string | null)[] = [" + (", ".join(labels) if chapters else "") + "];\n\n")
    if any(label == "course layer" for label, _ in kits):
        # Course section dividers number themselves by their position here (kit/course-layer.tsx: useSectionNo).
        page_chunks = {c.name: c for _, chunks in sections for c in chunks if c.kind == "decl"}
        dividers = [i for i, p in enumerate(deck_pages, 1) if p in page_chunks and "<SectionDividerPage" in page_chunks[p].text]
        out.append(f"const SECTION_PAGES: number[] = [{', '.join(map(str, dividers))}];\n\n")
    out.append("export const meta: SlideMeta = {\n")
    out.append(f"  title: {ts_str(recipe['title'])},\n")
    out.append(f"  createdAt: '{recipe['created']}',\n")
    out.append("};\n\n")
    out.append("export default [\n")
    last = None
    for mid, ps in order:
        if mid != last:
            out.append(f"  // {mid}\n")
            last = mid
        out += [f"  {p},\n" for p in ps]
    out.append("] satisfies Page[];\n\n")
    out.append("// Speaker notes: index-aligned with the default export (one entry per page).\n")
    out.append("export const notes: (string | undefined)[] = [\n")
    overrides = recipe.get("notes") or {}
    unknown = sorted(set(overrides) - set(deck_pages))
    if unknown:
        raise SystemExit(f"{name}: notes for pages not in the deck: {unknown}")
    brief = presenter_brief(recipe, len(deck_pages))
    for i, (mid, p) in enumerate(((m, p) for m, ps in order for p in ps), 1):
        if mid.startswith("@"):
            title, value = GENERATED[mid][2], tpl(recipe[GENERATED[mid][1]].get("notes", ""))
        else:
            title, value = modules[mid].src.notes.get(p, (p, "undefined"))
        if p in overrides:
            value = tpl(overrides[p])
        if i == 1:
            # The first slide's notes open with the deck brief, so it's in presenter view and in exported PPTX notes.
            value = tpl(brief) if value == "undefined" else "`" + tpl(brief)[1:-1] + "\n\n" + value[1:]
        out.append(f"  // {i:02d} {title}\n")
        out.append(f"  {value},\n")
    out.append("];\n")
    return SLIDES / rid / "index.tsx", "".join(out)


def ts_str(s: str) -> str:
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def ts_lit(v) -> str:
    """A TypeScript literal for a YAML value."""
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, str):
        return ts_str(v)
    if isinstance(v, list):
        return "[" + ", ".join(ts_lit(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{ " + ", ".join(f"{k}: {ts_lit(x)}" for k, x in v.items()) + " }"
    raise SystemExit(f"can't write {v!r} as a literal")


def tpl(text: str) -> str:
    """Speaker notes as a template literal."""
    t = (text or "").strip().replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
    return f"`{t}`" if t else "undefined"


SITE = ROOT / "library" / "site.yaml"


def presenter_brief(recipe: dict, pages: int) -> str:
    """The "Before you present" block: what the deck is for, from the recipe, and where the presenter guide is."""
    site = yaml.safe_load(SITE.read_text())
    guide = site["site_url"].rstrip("/") + "/" + site["guide_path"].lstrip("/")
    customize = site["site_url"].rstrip("/") + "/" + site["customize_path"].lstrip("/")

    def lower_first(s: str) -> str:
        return s[0].lower() + s[1:] if len(s) > 1 and s[1].islower() else s

    deck = f"{recipe['title']}, {pages} slides" + (f", {recipe['length']}" if recipe.get("length") else "")
    lines = ["Before you present", f"Deck: {deck}."]
    if recipe.get("audience"):
        lines.append(f"Audience: {recipe['audience']}")
    if recipe.get("outcome"):
        lines.append(f"Afterwards, people can {lower_first(recipe['outcome'])}")
    if recipe.get("call_to_action"):
        lines.append(f"Call to action: {recipe['call_to_action']}")
    if recipe.get("prerequisites"):
        lines.append(f"Assumes: {recipe['prerequisites']}")
    lines.append(f"How to present and represent MONAI: {guide}")
    lines.append(f"How to cut this deck or combine it with others: {customize}")
    if recipe.get("handouts"):
        handouts = site["site_url"].rstrip("/") + "/" + site["handouts_path"].lstrip("/")
        lines.append(f"Handouts ({recipe['handouts']}): {handouts}")
    return "\n".join(lines)


# "@entry": (page name, recipe block, notes title)
GENERATED = {"@cover": ("DeckCover", "cover", "Cover"), "@agenda": ("DeckAgenda", "agenda", "Agenda"), "@next": ("DeckNext", "next", "Next step")}


def generated_page(entry: str, recipe: dict) -> str:
    """Code for a page generated from the recipe (layouts live in the kit's "Deck pages" section)."""
    name, block, _ = GENERATED[entry]
    b = recipe[block]
    if entry == "@cover":
        props = {k: b[k] for k in ("eyebrow", "title", "subtitle", "tags", "footer") if k in b}
        component, attach = "CoverLayout", f"\n{name}.transition = settle;\n"
    elif entry == "@agenda":
        if len(b["rows"]) > 8:
            raise SystemExit(f"{recipe['id']}: an agenda fits at most 8 rows")
        props, component, attach = {"title": b["title"], "rows": b["rows"]}, "AgendaPage", ""
    else:
        if len(b["links"]) > 4:
            raise SystemExit(f"{recipe['id']}: the next-step page fits at most 4 links")
        props = {"outcome": recipe["outcome"], "cta": recipe["call_to_action"], "links": b["links"]}
        component, attach = "NextStepsPage", ""
    body = "".join(f"    {k}={{{ts_lit(v)}}}\n" for k, v in props.items())
    return f"const {name}: Page = () => (\n  <{component}\n{body}  />\n);\n{attach}"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("recipes", nargs="*", type=Path, help="recipe files (default: all in library/recipes/)")
    ap.add_argument("--check", action="store_true", help="don't write; exit 1 if a generated deck is out of date")
    args = ap.parse_args()
    paths = args.recipes or sorted(RECIPES.glob("*.yaml"))
    stale = []
    for rp in paths:
        out_path, text = assemble(rp)
        rel = out_path.relative_to(ROOT)
        current = out_path.read_text() if out_path.exists() else None
        if args.check:
            if current != text:
                stale.append(str(rel))
            continue
        if current != text:
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_text(text)
            print(f"wrote {rel} ({text.count(chr(10))} lines)")
        else:
            print(f"up to date {rel}")
    if stale:
        print("out of date (run `uv run tools/assemble.py`):\n  " + "\n  ".join(stale))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
