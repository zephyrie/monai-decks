"""Split an existing open-slide deck into the shared kit and library modules, following a mapping file.

    uv run tools/import_deck.py library/imports/workshop-v1.0.0.yaml           # write kit + modules
    uv run tools/import_deck.py library/imports/workshop-v1.0.0.yaml --dry-run # report only

The mapping names the source deck, where its kit ends, and which pages go in which module. Helpers (non-page
declarations) go to the one module whose pages use them. A helper used by pages in more than one module moves to
the kit's "Shared helpers" section. Asset imports go wherever they're used, rewritten to `@assets/`.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from deckparts import (  # noqa: E402
    Chunk,
    chunk_refs,
    parse_deck_notes,
    parse_default_array,
    parse_import,
    references,
    render_module_notes,
    scan,
)

ROOT = Path(__file__).resolve().parent.parent


def rewrite(text: str, rules: dict[str, str]) -> str:
    for a, b in rules.items():
        text = text.replace(f"'{a}", f"'{b}")
    return text


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mapping")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    cfg = yaml.safe_load(Path(args.mapping).read_text())
    src_path = ROOT / cfg["source"]
    src = src_path.read_text()
    rules = cfg.get("asset_rewrite", {})
    chunks = scan(src)
    # Real references (Babel scope analysis), computed before any comment moves so line numbers still match.
    cref = {id(c): r for c, r in zip(chunks, chunk_refs(chunks, references(src_path)))}

    # ── Regions: [header] imports+kit | pages | deck (meta/default/notes) ──
    def banner_title_index(title: str) -> int:
        for i, c in enumerate(chunks):
            if c.kind == "comment" and c.text.strip() == f"// {title}" and i and chunks[i - 1].kind == "banner":
                return i - 1
        raise SystemExit(f"banner '{title}' not found")

    kit_end = banner_title_index(cfg["kit_until_banner"])
    deck_start = banner_title_index(cfg["deck_banner"])
    head, page_region = chunks[:kit_end], chunks[kit_end:deck_start]

    page_of: dict[str, str] = {}
    for m in cfg["modules"]:
        for p in m["pages"]:
            page_of[p] = m["id"]
    arr = parse_default_array(src)
    missing = [p for p in arr if p not in page_of]
    if missing:
        raise SystemExit(f"pages not mapped to a module: {missing}")
    notes = dict(zip(arr, parse_deck_notes(src)))

    imports = [c for c in head if c.kind == "import"]
    kit_body = [c for c in head if c.kind != "import"]
    # Drop the source file's header doc comment (the first comment chunk); decks get a generated header.
    if kit_body and kit_body[0].kind == "comment" and kit_body[0].text.startswith("/**"):
        kit_body = kit_body[1:]

    # Free comments in the page region (separated from a decl by a blank line) travel with the next decl.
    decls: list[Chunk] = []
    carry = ""
    for i, c in enumerate(page_region):
        if c.kind == "comment":
            # Section titles sit between two banner lines; modules get their own headers instead.
            if i and page_region[i - 1].kind == "banner":
                continue
            carry += c.text + "\n"
            continue
        if c.kind in ("decl", "attach"):
            if carry:
                c.comment = carry + c.comment
                carry = ""
            decls.append(c)
    names = {c.name for c in decls if c.kind == "decl"}
    kit_names = {c.name for c in kit_body if c.kind == "decl"}

    # ── Assign helpers by which modules' pages reach them ──
    refs = {c.name: (cref[id(c)] & names) - {c.name} for c in decls if c.kind == "decl"}
    for c in decls:  # attach statements (Page.transition = x) make the target depend on x
        if c.kind == "attach" and c.name in refs:
            refs[c.name] |= (cref[id(c)] & names) - {c.name}
    users: dict[str, set[str]] = {n: set() for n in names}
    for page, mod in page_of.items():
        seen, stack = set(), [page]
        while stack:
            n = stack.pop()
            if n in seen:
                continue
            seen.add(n)
            users[n].add(mod)
            # Follow helpers only: a page that mentions another page isn't using it.
            stack += [r for r in refs.get(n, ()) if r not in page_of]
    owner: dict[str, str] = {}
    shared: list[str] = []
    orphan: list[str] = []
    last_mod = cfg["modules"][0]["id"]
    for c in decls:  # walk in file order so orphans land in the module around them
        if c.kind != "decl":
            continue
        if c.name in page_of:
            owner[c.name] = last_mod = page_of[c.name]
            continue
        u = users[c.name]
        if len(u) == 1:
            owner[c.name] = next(iter(u))
        elif len(u) > 1:
            owner[c.name] = "@kit"
            shared.append(f"{c.name} (used by {', '.join(sorted(u))})")
        else:
            owner[c.name] = last_mod
            orphan.append(f"{c.name} -> {last_mod}")
    for c in decls:
        if c.kind == "attach":
            owner_key = c.name if c.name in owner else None
            if owner_key is None:
                raise SystemExit(f"attach statement for unknown name: {c.text.strip()}")
    kit_refs = set().union(*(cref[id(c)] for c in kit_body)) & names
    if kit_refs:
        print(f"note: kit references page-region names: {sorted(kit_refs)}")

    print(f"source: {cfg['source']} ({len(arr)} pages, {len(decls)} page-region statements)")
    print(f"shared helpers moved to the kit: {shared or 'none'}")
    print(f"unreferenced helpers kept by position: {orphan or 'none'}")

    # ── Imports: route each asset import to every file that uses it ──
    # Which files use each asset import: the kit, and/or the owners of the chunks that reference it.
    import_users: dict[str, set[str]] = {}
    for c in chunks:
        r = cref.get(id(c), set())
        who = "@kit" if c in kit_body else (owner.get(c.name) if c.kind in ("decl", "attach") else None)
        for name in r:
            if who:
                import_users.setdefault(name, set()).add(who)

    def used_imports(who: str) -> list[str]:
        out = []
        for c in imports:
            kind, source, specs = parse_import(c.text)
            if kind == "default" and who in import_users.get(specs[0], ()):
                out.append(rewrite(c.text, rules))
        return out

    framework = [c.text for c in imports if parse_import(c.text)[0] == "named"]

    # ── Write the kit ──
    shared_chunks = [c for c in decls if owner.get(c.name) == "@kit"]
    kit_text_body = rewrite("".join(c.full for c in kit_body), rules).rstrip("\n") + "\n"
    if shared_chunks:
        kit_text_body += (
            "\n// ════════════════════════════════════════════════════════════════════════════\n"
            "// Shared helpers (used by pages in more than one module)\n"
            "// ════════════════════════════════════════════════════════════════════════════\n\n"
            + "\n".join(rewrite(c.full, rules).rstrip("\n") + "\n" for c in shared_chunks)
        )
    kit_text = (
        "/**\n"
        " * MONAI deck kit: brand tokens, fonts and motion CSS, transitions, helpers, and the components every deck\n"
        " * shares. tools/assemble.py pastes this file (minus this header) at the top of every generated deck.\n"
        f" * Imported from {cfg['source']} at {cfg['source_ref']}.\n"
        " */\n"
        + "".join(framework)
        + "\n"
        + "".join(used_imports("@kit"))
        + "\n"
        + kit_text_body.lstrip("\n")
    )

    # ── Write modules ──
    outputs: dict[Path, str] = {ROOT / cfg["kit_out"]: kit_text}
    for m in cfg["modules"]:
        mid = m["id"]
        mine = [c for c in decls if owner.get(c.name) == mid]
        body = "\n".join(rewrite(c.full, rules).rstrip("\n") + "\n" for c in mine)
        note_entries = [(p, notes[p][0], notes[p][1]) for p in m["pages"]]
        imps = used_imports(mid)
        header = (
            "/**\n"
            f" * Module {mid}: {m['title']}\n"
            " *\n"
            f" * {m['source']}. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into\n"
            " * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from\n"
            " * kit/monai-kit.tsx and aren't imported here.\n"
            " */\n"
        )
        text = header + "".join(imps) + ("\n" if imps else "") + body + "\n" + render_module_notes(note_entries)
        outputs[ROOT / "library" / "modules" / mid / "module.tsx"] = text
        meta = {
            "id": mid,
            "title": m["title"],
            "pages": m["pages"],
            "source": m["source"],
            "verified_against": cfg.get("verified_against", {}),
            "minutes": round(len(m["pages"]) * m.get("minutes_per_page", 1.2), 1),
        }
        outputs[ROOT / "library" / "modules" / mid / "module.yaml"] = yaml.safe_dump(meta, sort_keys=False, width=120)

    for path, text in outputs.items():
        rel = path.relative_to(ROOT)
        print(f"{'would write' if args.dry_run else 'wrote'} {rel} ({text.count(chr(10))} lines)")
        if not args.dry_run:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
