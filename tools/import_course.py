"""Import topic pages from the MONAI Core course into the library, following a mapping file.

    uv run tools/import_course.py library/imports/course-9083afd.yaml

Reads the course repo at a fixed commit (`git show`, so uncommitted work there is never touched) and writes:

* kit/course-layer.tsx: the course kit's components that the workshop kit doesn't have, plus prefixed copies
  (`Ck...`) of the ones both kits define differently, with the mapping's chrome patches applied. Components that
  are identical in both kits are left to the workshop kit.
* library/modules/<id>/: one module per mapped group of course pages. Each week's top-level names get a prefix
  (`W2_...`) so weeks never collide, and references to renamed kit components become `Ck...`. Renames use Babel's
  binding positions (tools/refs.mjs), so text on slides is never touched.
* library/modules/course-wNN-support/: helpers that more than one module of a week uses.
* assets/course/wNN/: the images and data those pages import.

Helpers used only by pages the mapping leaves out (objectives, prompt cards, checkpoints, ...) are dropped.

Edits made to the imported files afterwards go in the mapping's `edits_patch` (a `git diff` of those files), which
is applied after every import, so re-importing keeps them. To change the edits: edit the files, then regenerate the
patch with `git diff -- <course module dirs> kit/course-layer.tsx > <patch>` against a fresh import.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import tempfile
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
TOOLS = ROOT / "tools"
KIT_OPEN, KIT_CLOSE = "// <course-kit>", "// </course-kit>"
EXPORTS = {"meta", "notes", "default", "design", "transition"}


def git_show(repo: Path, commit: str, path: str, binary: bool = False) -> str | bytes:
    res = subprocess.run(["git", "-C", str(repo), "show", f"{commit}:{path}"], capture_output=True, check=True)
    return res.stdout if binary else res.stdout.decode()


def positions(text: str) -> dict:
    with tempfile.NamedTemporaryFile("w", suffix=".tsx", delete=False) as f:
        f.write(text)
        tmp = f.name
    try:
        res = subprocess.run(["node", str(TOOLS / "refs.mjs"), tmp, "--positions"], capture_output=True, text=True)
        if res.returncode:
            raise SystemExit(f"tools/refs.mjs failed:\n{res.stderr}")
        return json.loads(res.stdout)
    finally:
        Path(tmp).unlink()


def rename(text: str, plan: dict[str, str], only_refs: set[str] = frozenset()) -> str:
    """Rename top-level bindings (old -> new) at their exact positions. Names in only_refs keep their declaration."""
    pos = positions(text)
    edits: list[tuple[int, int, str]] = []
    for old, new in plan.items():
        if old not in pos:
            continue
        if old not in only_refs:
            for s, _e in pos[old]["decl"]:
                edits.append((s, s + len(old), new))
        for s, _e, shorthand in pos[old]["refs"]:
            edits.append((s, s + len(old), f"{old}: {new}" if shorthand else new))
    for s, e, new in sorted(edits, reverse=True):
        assert text[s:e] in plan or text[s:e] == new, (text[s:e], new)
        text = text[:s] + new + text[e:]
    return text


def relabel_notebook(text: str, wp: str, label: str) -> str:
    """Point a week's code-panel title helper (`const W2_NB = ...;`) at `label`, keeping its shape (string or
    function of the section number)."""
    pat = re.compile(rf"^const {re.escape(wp)}NB = (.*);([ \t]*//.*)?$", re.M)
    m = pat.search(text)
    if not m:
        return text
    lit = "'" + label.replace("'", "\\'") + "'"
    rhs = f"(_n: number) => {lit}" if m.group(1).lstrip().startswith("(") else lit
    return text[: m.start()] + f"const {wp}NB = {rhs};" + text[m.end() :]


def kit_region(chunks: list[Chunk]) -> tuple[int, int]:
    """(first, last) chunk indexes of the pasted course kit. Markers may sit in a chunk's attached comment."""

    def has(c: Chunk, marker: str) -> bool:
        return any(line.strip() == marker for line in c.full.splitlines())

    a = next(i for i, c in enumerate(chunks) if has(c, KIT_OPEN))
    b = next(i for i, c in enumerate(chunks) if has(c, KIT_CLOSE))
    if chunks[b].kind != "comment":
        # The close marker is attached to the first deck statement: keep the statement, drop the marker line.
        c = chunks[b]
        c.comment = "".join(l for l in c.comment.splitlines(keepends=True) if l.strip() != KIT_CLOSE)
        b -= 1
    return a, b


def decl_names(chunks: list[Chunk]) -> dict[str, str]:
    return {c.name: c.text for c in chunks if c.kind == "decl"}


def library_names() -> set[str]:
    """Top-level names in the workshop kit and every non-course module."""
    names = set(decl_names(scan((ROOT / "kit" / "monai-kit.tsx").read_text())))
    for mod in (ROOT / "library" / "modules").glob("*/module.yaml"):
        meta = yaml.safe_load(mod.read_text())
        if "course" in (meta.get("layers") or []):
            continue
        names |= set(decl_names(scan((mod.parent / "module.tsx").read_text())))
    return names


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mapping")
    args = ap.parse_args()
    cfg = yaml.safe_load(Path(args.mapping).read_text())
    repo = (ROOT / cfg["course_repo"]).resolve()
    commit = cfg["commit"]
    prefix = cfg["conflict_prefix"]
    outputs: dict[Path, str | bytes] = {}

    # ── Course layer ──
    kit_text = git_show(repo, commit, "kit/course-kit.tsx")
    workshop = decl_names(scan((ROOT / "kit" / "monai-kit.tsx").read_text()))
    taken = library_names()
    ck = decl_names(scan(kit_text))
    identical = {n for n in ck if n in workshop and ck[n] == workshop[n]}
    conflicts = sorted(n for n in ck if n in taken and n not in identical)
    plan = {n: prefix + n for n in conflicts}
    layer = rename(kit_text, plan)
    for p in cfg.get("layer_patches", []):
        if layer.count(p["find"]) != 1:
            raise SystemExit(f"layer patch must match exactly once ({layer.count(p['find'])}x): {p['find']!r}")
        layer = layer.replace(p["find"], p["replace"])
    chunks = scan(layer)
    keep = []
    for c in chunks:
        if c.kind == "decl" and c.name in identical:
            continue
        if c.kind == "comment" and c.text.startswith("/*") and not keep:
            continue  # the course kit's own header
        keep.append(c)
    header = (
        "/**\n"
        " * Course layer: components from the MONAI Core course kit that course modules use.\n"
        f" * GENERATED by tools/import_course.py from {cfg['course_repo']}/kit/course-kit.tsx at {commit}; don't edit.\n"
        " * Components identical to kit/monai-kit.tsx are left out. Ones both kits define differently are renamed\n"
        f" * with the `{prefix}` prefix ({', '.join(plan.values())}).\n"
        " * Chrome patches from the mapping file replace the course's week labels with generic ones.\n"
        " */\n"
    )
    outputs[ROOT / cfg["layer_out"]] = header + "".join(c.full for c in keep).lstrip("\n")
    print(f"course layer: {len(ck)} kit names, {len(identical)} identical (left to the workshop kit), "
          f"{len(conflicts)} renamed: {', '.join(conflicts)}")

    # ── Weeks ──
    for wk in cfg["weeks"]:
        week, wp, deck = wk["week"], wk["prefix"], wk["deck"]
        src = git_show(repo, commit, f"{deck}/index.tsx")
        ch = scan(src)
        a, b = kit_region(ch)
        kit_names = set(decl_names(ch[a : b + 1]))
        deck_chunks = ch[b + 1 :]
        local = {c.name for c in deck_chunks if c.kind == "decl"} - EXPORTS
        for c in deck_chunks:
            if c.kind == "import" and parse_import(c.text)[0] == "default":
                local.add(parse_import(c.text)[2][0])
        wplan = {n: wp + n for n in sorted(local)}
        wplan.update({n: prefix + n for n in conflicts if n in kit_names})
        text = rename(src, wplan, only_refs=set(conflicts))
        if cfg.get("notebook_label"):
            text = relabel_notebook(text, wp, cfg["notebook_label"].format(week=week))
        for patch in wk.get("patches", []):  # wording fixes, written against the renamed (W2_...) source
            if text.count(patch["find"]) != 1:
                raise SystemExit(f"week {week} patch must match exactly once ({text.count(patch['find'])}x): {patch['find']!r}")
            text = text.replace(patch["find"], patch["replace"])
        ch = scan(text)
        a, b = kit_region(ch)
        tmp = Path(tempfile.mkstemp(suffix=".tsx")[1])
        tmp.write_text(text)
        try:
            crefs = chunk_refs(ch, references(tmp))
        finally:
            tmp.unlink()
        cref = {id(c): r for c, r in zip(ch, crefs)}
        body = [c for c in ch[b + 1 :] if not (c.kind == "decl" and c.name in EXPORTS)]
        decls = [c for c in body if c.kind in ("decl", "attach")]
        imports = [c for c in body if c.kind == "import"]
        names = {c.name for c in decls if c.kind == "decl"}

        arr = parse_default_array(text)
        notes = dict(zip(arr, parse_deck_notes(text)))
        groups = list(wk["modules"])
        if wk.get("sources_module"):
            groups.append({"id": wk["sources_module"], "title": f"Sources: {wk['title']}", "pages": ["Sources"],
                           "minutes_per_page": 0.3, "sources_page": True})
        page_of: dict[str, str] = {}
        for g in groups:
            g["pages"] = [wp + p for p in g["pages"]]
            for p in g["pages"]:
                if p not in arr:
                    raise SystemExit(f"week {week}: no page {p}")
                page_of[p] = g["id"]
        all_pages = set(arr)

        refs = {c.name: (cref[id(c)] & names) - {c.name} for c in decls if c.kind == "decl"}
        for c in decls:
            if c.kind == "attach" and c.name in refs:
                refs[c.name] |= (cref[id(c)] & names) - {c.name}
        users: dict[str, set[str]] = {n: set() for n in names}
        for page, gid in page_of.items():
            seen, stack = set(), [page]
            while stack:
                n = stack.pop()
                if n in seen:
                    continue
                seen.add(n)
                users[n].add(gid)
                stack += [r for r in refs.get(n, ()) if r not in all_pages]
        support_id = f"course-w{week:02d}-support"
        owner: dict[str, str] = {}
        dropped = []
        for c in decls:
            if c.kind != "decl":
                continue
            u = users[c.name]
            if c.name in page_of:
                owner[c.name] = page_of[c.name]
            elif c.name in all_pages or not u:
                dropped.append(c.name)
            elif len(u) == 1:
                owner[c.name] = next(iter(u))
            else:
                owner[c.name] = support_id

        # Assets: copy what kept code imports, rewrite paths.
        import_users: dict[str, set[str]] = {}
        for c in decls:
            who = owner.get(c.name)
            if who:
                for n in cref[id(c)]:
                    import_users.setdefault(n, set()).add(who)
        asset_dir = f"course/w{week:02d}"

        def imports_for(gid: str) -> list[str]:
            out = []
            for c in imports:
                kind, source, specs = parse_import(c.text)
                if kind != "default":
                    out.append(c.text)
                    continue
                if gid not in import_users.get(specs[0], ()):
                    continue
                if not source.startswith("./assets/"):
                    out.append(c.text)
                    continue
                rel = source[len("./assets/") :]
                dest = ROOT / "assets" / asset_dir / Path(rel).name
                outputs[dest] = git_show(repo, commit, f"{deck}/assets/{rel}", binary=True)
                out.append(c.text.replace(f"'{source}'", f"'@assets/{asset_dir}/{Path(rel).name}'"))
            return out

        support_chunks = [c for c in decls if owner.get(c.name) == support_id]
        written = []
        for g in groups + ([{"id": support_id, "title": f"Course week {week} shared helpers", "pages": [],
                             "support": True}] if support_chunks else []):
            gid = g["id"]
            mine = [c for c in decls if owner.get(c.name) == gid]
            code = "\n".join(c.full.rstrip("\n") + "\n" for c in mine)
            imps = imports_for(gid)
            needs_support = bool(support_chunks) and not g.get("support") and any(
                cref[id(c)] & {s.name for s in support_chunks} for c in mine
            )
            src_line = g.get("source") or f"MONAI Core course, week {week} ({wk['title']}), commit {commit}"
            head = (
                "/**\n"
                f" * Module {gid}: {g['title']}\n"
                " *\n"
                f" * Copied from the {src_line} by tools/import_course.py. Week names carry the `{wp}` prefix.\n"
                " * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.\n"
                " */\n"
            )
            entries = [(p, notes[p][0], notes[p][1]) for p in g["pages"]]
            text_out = head + "".join(i.rstrip("\n") + "\n" for i in imps) + ("\n" if imps else "") + code
            text_out += "\n" + render_module_notes(entries)
            d = ROOT / "library" / "modules" / gid
            outputs[d / "module.tsx"] = text_out
            meta = {"id": gid, "title": g["title"], "pages": g["pages"], "source": src_line, "layers": ["course"]}
            if needs_support:
                meta["requires"] = [support_id]
            if g.get("support"):
                meta["support"] = True
            meta["verified_against"] = {"monai": cfg["monai"]}
            meta["minutes"] = round(len(g["pages"]) * g.get("minutes_per_page", 1.4), 1)
            outputs[d / "module.yaml"] = yaml.safe_dump(meta, sort_keys=False, width=120)
            written.append(f"{gid} ({len(g['pages'])} pages, {len(mine)} statements)")
        print(f"week {week}: {', '.join(written)}; dropped {len(dropped)} helpers used only by course-only pages")

    for path, data in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(data, bytes):
            path.write_bytes(data)
        else:
            path.write_text(data)
    n_assets = sum(1 for p in outputs if p.is_relative_to(ROOT / "assets"))
    print(f"wrote {len(outputs) - n_assets} module/layer files and {n_assets} assets")

    # Hand edits made after the import (for example a language pass) live in a patch, re-applied on every import.
    if cfg.get("edits_patch"):
        patch = ROOT / cfg["edits_patch"]
        res = subprocess.run(["git", "apply", "--whitespace=nowarn", str(patch)], cwd=ROOT, capture_output=True, text=True)
        if res.returncode:
            raise SystemExit(f"{cfg['edits_patch']} no longer applies to the fresh import:\n{res.stderr}")
        print(f"applied {cfg['edits_patch']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
