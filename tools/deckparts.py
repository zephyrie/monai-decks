"""Split open-slide TSX files into top-level pieces, and read and write the library's module format.

Used by tools/assemble.py (recipes -> decks) and tools/import_deck.py (an existing deck -> kit + modules).

The parser is line-based. It relies on the formatting every deck here already follows: top-level statements start at
column 0 and their bodies are indented. A multi-line template literal can hold column-0 text (code snippets such as
`import torch`, speaker notes), so the scanner tracks whether each line starts inside one (`tpl_state`), skipping
strings, regex literals and comments that may contain backticks.
"""

from __future__ import annotations

import json
import re
import subprocess
from dataclasses import dataclass, field
from pathlib import Path

TOOLS = Path(__file__).resolve().parent

DECL_RE = re.compile(r"^(?:export\s+)?(?:const|let|function|type|interface|class)\s+([A-Za-z_]\w*)")
ATTACH_RE = re.compile(r"^([A-Za-z_]\w*)\.\w+\s*=")
IMPORT_RE = re.compile(r"^import\b")
PAGE_RE = re.compile(r"^(?:export\s+)?const\s+([A-Za-z_]\w*)\s*:\s*Page\s*=")
BANNER_RE = re.compile(r"^// [═─]{8,}")
IDENT_RE = re.compile(r"[A-Za-z_]\w*")


REGEX_PREV = set("(,=:[!&|?{};+-*%<>~^")


def _regex_start(line: str, i: int) -> bool:
    """Is the '/' at i the start of a regex literal (not division)?"""
    j = i - 1
    while j >= 0 and line[j] in " \t":
        j -= 1
    if j < 0:
        return True
    if line[j] in REGEX_PREV:
        return True
    word = re.search(r"([A-Za-z_]\w*)$", line[: j + 1])
    return bool(word and word.group(1) in ("return", "typeof", "case", "in", "of"))


def tpl_state(line: str, in_tpl: bool) -> bool:
    """Whether a template literal is still open at the end of this line, given whether one was open at its start.

    Outside a template it skips '...' and "..." strings, regex literals (which may contain backticks) and // comments;
    inside one it skips escapes and ${...} expressions (nested templates on the same line come in pairs).
    """
    if not in_tpl:
        s = line.lstrip()
        if s.startswith("*") or s.startswith("/*") or s.startswith("//"):
            return False  # comment line
    i, n = 0, len(line)
    while i < n:
        ch = line[i]
        if in_tpl:
            if ch == "\\":
                i += 2
                continue
            if ch == "`":
                in_tpl = False
            elif line.startswith("${", i):
                depth, i = 1, i + 2
                while i < n and depth:
                    c = line[i]
                    if c == "{":
                        depth += 1
                    elif c == "}":
                        depth -= 1
                    elif c == "`":
                        k = line.find("`", i + 1)
                        i = k if k != -1 else n
                    i += 1
                continue
            i += 1
            continue
        if line.startswith("//", i):
            break
        if ch in "'\"":
            j = i + 1
            while j < n and line[j] != ch:
                j += 2 if line[j] == "\\" else 1
            i = j + 1
            continue
        if ch == "/" and _regex_start(line, i):
            j, in_class = i + 1, False
            while j < n:
                c = line[j]
                if c == "\\":
                    j += 2
                    continue
                if c == "[":
                    in_class = True
                elif c == "]":
                    in_class = False
                elif c == "/" and not in_class:
                    break
                j += 1
            i = j + 1
            continue
        if ch == "`":
            in_tpl = True
        i += 1
    return in_tpl


@dataclass
class Chunk:
    kind: str  # import | decl | attach | comment | banner | blank | other
    text: str  # exact source text, newline-terminated lines
    name: str = ""  # declared name (decl), target name (attach)
    is_page: bool = False
    comment: str = ""  # comment lines directly above a decl/attach, kept with it
    deps: set[str] = field(default_factory=set)

    @property
    def full(self) -> str:
        return self.comment + self.text


def scan(text: str) -> list[Chunk]:
    """Split a TSX file into top-level chunks. ''.join(c.full for c in chunks) == text."""
    lines = text.splitlines(keepends=True)
    starts: list[tuple[int, str]] = []  # (line index, kind) of each top-level line that starts something
    in_tpl = False
    for i, line in enumerate(lines):
        if not in_tpl:
            s = line.rstrip("\n")
            if IMPORT_RE.match(s):
                starts.append((i, "import"))
            elif DECL_RE.match(s) or s.startswith("export default"):
                starts.append((i, "decl"))
            elif ATTACH_RE.match(s):
                starts.append((i, "attach"))
            elif BANNER_RE.match(s):
                starts.append((i, "banner"))
            elif s.startswith("//") or s.startswith("/*"):
                starts.append((i, "comment"))
            elif s.strip() == "":
                starts.append((i, "blank"))
        in_tpl = tpl_state(line, in_tpl)

    # Group: a comment/banner/blank start runs one line (block comments run to their close); decl/import/attach run
    # until the next start that isn't inside their body. Bodies are indented, so the next column-0 start ends them.
    chunks: list[Chunk] = []
    idx = 0
    marks = dict(starts)
    n = len(lines)
    while idx < n:
        kind = marks.get(idx, "other")
        if kind in ("blank", "banner"):
            chunks.append(Chunk(kind, lines[idx]))
            idx += 1
            continue
        if kind == "comment":
            j = idx
            if lines[idx].startswith("/*"):
                while j < n and "*/" not in lines[j]:
                    j += 1
            chunks.append(Chunk("comment", "".join(lines[idx : j + 1])))
            idx = j + 1
            continue
        enders = ("import", "decl", "attach", "banner", "comment")
        j = idx + 1
        while j < n:
            k = marks.get(j)
            if k in enders:
                break
            if k == "blank":
                # A blank line ends the statement only if the next non-blank line starts a new top-level one;
                # otherwise it's a blank line inside a body (between hooks, say).
                nxt = j
                while nxt < n and marks.get(nxt) == "blank":
                    nxt += 1
                if nxt >= n or marks.get(nxt) in enders:
                    break
            j += 1
        body = "".join(lines[idx:j])
        first = lines[idx].rstrip("\n")
        if kind == "import":
            c = Chunk("import", body)
        elif kind == "decl":
            m = DECL_RE.match(first)
            name = m.group(1) if m else ("default" if first.startswith("export default") else "")
            c = Chunk("decl", body, name=name, is_page=bool(PAGE_RE.match(first)))
        elif kind == "attach":
            c = Chunk("attach", body, name=ATTACH_RE.match(first).group(1))
        else:
            c = Chunk("other", body)
        chunks.append(c)
        idx = j

    # Attach comment lines that sit directly above a decl/attach (no blank line between) to it.
    out: list[Chunk] = []
    for c in chunks:
        if c.kind in ("decl", "attach", "import"):
            pending = ""
            while out and out[-1].kind == "comment":
                pending = out.pop().text + pending
            c.comment = pending
        out.append(c)
    assert "".join(c.full for c in out) == text, "scan() lost text"
    return out


def idents(text: str) -> set[str]:
    return set(IDENT_RE.findall(text))


def references(path: Path) -> dict[str, list[int]]:
    """{top-level binding: [lines that reference it]} from Babel's scope analysis (tools/refs.mjs)."""
    res = subprocess.run(["node", str(TOOLS / "refs.mjs"), str(path)], capture_output=True, text=True, check=False)
    if res.returncode:
        raise SystemExit(f"tools/refs.mjs failed on {path}:\n{res.stderr}")
    return json.loads(res.stdout)


def chunk_refs(chunks: list[Chunk], refs: dict[str, list[int]]) -> list[set[str]]:
    """For each chunk, the top-level names referenced inside its lines (1-based, inclusive ranges)."""
    ranges = []
    line = 1
    for c in chunks:
        n = c.full.count("\n")
        ranges.append((line, line + n - 1))
        line += n
    out: list[set[str]] = [set() for _ in chunks]
    for name, lines in refs.items():
        for ln in lines:
            # Chunks are contiguous and in order, so a binary search would do; files are small enough for a scan.
            for i, (a, b) in enumerate(ranges):
                if a <= ln <= b:
                    out[i].add(name)
                    break
    # TypeScript type names aren't bindings in Babel's scope, so a type declared here counts as used by any statement
    # whose code names it. Types are rare in decks and have distinctive names.
    types = [c.name for c in chunks if c.kind == "decl" and TYPE_RE.match(c.text)]
    for t in types:
        pat = re.compile(rf"\b{re.escape(t)}\b")
        for i, c in enumerate(chunks):
            if c.name != t and pat.search(c.text):
                out[i].add(t)
    return out


TYPE_RE = re.compile(r"^(?:export\s+)?(?:type|interface)\s")


# ── Notes and page arrays ────────────────────────────────────────────────────────────────────────────────────────


def split_entries(body: str, start_re: re.Pattern[str]) -> list[tuple[re.Match[str], str]]:
    """Split an array/object body into entries at lines matching start_re that sit outside template literals."""
    entries: list[tuple[re.Match[str], list[str]]] = []
    in_tpl = False
    for line in body.splitlines(keepends=True):
        m = None if in_tpl else start_re.match(line)
        if m:
            entries.append((m, [line]))
        elif entries:
            entries[-1][1].append(line)
        in_tpl = tpl_state(line, in_tpl)
    return [(m, "".join(ls)) for m, ls in entries]


def strip_value(entry: str) -> str:
    """'  // 03 Title\\n  `text`,\\n' -> '`text`' (the value exactly as written, without the trailing comma)."""
    lines = entry.splitlines(keepends=True)[1:]
    v = "".join(lines).rstrip()
    if v.endswith(","):
        v = v[:-1]
    return v.strip()


def parse_deck_notes(src: str) -> list[tuple[str, str]]:
    """[(title, value)] from `export const notes = [ // NN Title \\n value, ... ];`."""
    start = src.index("export const notes")
    body = src[src.index("[", start) + 1 : src.rindex("];")]
    out = []
    for m, entry in split_entries(body, re.compile(r"^  // (\d+) (.*)$")):
        out.append((m.group(2).strip(), strip_value(entry)))
    return out


def parse_default_array(src: str) -> list[str]:
    start = src.index("export default [")
    body = src[start + len("export default [") : src.index("]", start)]
    names = []
    for line in body.splitlines():
        line = line.strip()
        if not line or line.startswith("//"):
            continue
        names += [n for n in (x.strip() for x in line.split(",")) if n]
    return names


# ── Module notes block ───────────────────────────────────────────────────────────────────────────────────────────

NOTES_OPEN = "// <notes>"
NOTES_CLOSE = "// </notes>"


def render_module_notes(entries: list[tuple[str, str, str]]) -> str:
    """entries: (page name, title, value). Written as an object so each entry is keyed by its page."""
    out = [NOTES_OPEN + "\n", "// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.\n",
           "export const notes = {\n"]
    for name, title, value in entries:
        out.append(f"  // {title}\n")
        out.append(f"  {name}: {value},\n")
    out.append("};\n")
    out.append(NOTES_CLOSE + "\n")
    return "".join(out)


def parse_module_notes(src: str) -> tuple[str, dict[str, tuple[str, str]]]:
    """Return (source without the notes block, {page: (title, value)})."""
    a = src.index(NOTES_OPEN)
    b = src.index(NOTES_CLOSE) + len(NOTES_CLOSE)
    block = src[a:b]
    body = block[block.index("{") + 1 : block.rindex("};")]
    notes: dict[str, tuple[str, str]] = {}
    for m, entry in split_entries(body, re.compile(r"^  // (.*)$")):
        title = m.group(1).strip()
        rest = entry.split("\n", 1)[1]
        km = re.match(r"\s*([A-Za-z_]\w*):\s", rest)
        if not km:
            raise ValueError(f"notes entry without a page key: {entry[:80]!r}")
        value = rest[km.end() :].rstrip()
        if value.endswith(","):
            value = value[:-1]
        notes[km.group(1)] = (title, value.strip())
    rest_src = src[:a].rstrip("\n") + "\n" + src[b:].lstrip("\n")
    return rest_src, notes


# ── Imports ──────────────────────────────────────────────────────────────────────────────────────────────────────

NAMED_IMPORT_RE = re.compile(r"import\s*\{([^}]*)\}\s*from\s*'([^']+)';", re.S)
DEFAULT_IMPORT_RE = re.compile(r"import\s+([A-Za-z_]\w*)\s+from\s+'([^']+)';")


def parse_import(text: str) -> tuple[str, str, list[str]]:
    """('named', source, specifiers) or ('default', source, [local name])."""
    t = text.strip()
    m = NAMED_IMPORT_RE.search(t)
    if m:
        specs = [s.strip() for s in m.group(1).split(",") if s.strip()]
        return "named", m.group(2), specs
    m = DEFAULT_IMPORT_RE.search(t)
    if m:
        return "default", m.group(2), [m.group(1)]
    raise ValueError(f"unsupported import: {t!r}")


def spec_name(spec: str) -> str:
    return spec.replace("type ", "").split(" as ")[-1].strip()


def render_named_import(source: str, specs: list[str]) -> str:
    specs = sorted(set(specs), key=lambda s: spec_name(s).lower())
    one = f"import {{ {', '.join(specs)} }} from '{source}';"
    if len(one) <= 120:
        return one + "\n"
    return "import {\n" + "".join(f"  {s},\n" for s in specs) + f"}} from '{source}';\n"
