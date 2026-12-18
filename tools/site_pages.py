"""The website's own pages: the landing page (every deck by level, with its brief), the presenter guide, and the
page on making your own version of a deck.

Used by tools/build_site.py. Deck facts come from library/recipes/*.yaml and the generated decks, the two guides'
text from docs/presenting-monai.md and docs/customizing-decks.md, and site settings from library/site.yaml.
"""

from __future__ import annotations

import html
import re
import sys
from pathlib import Path

import markdown
import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from deckparts import parse_default_array  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RECIPES = ROOT / "library" / "recipes"
SLIDES = ROOT / "slides"
GUIDE_MD = ROOT / "docs" / "presenting-monai.md"
CUSTOMIZE_MD = ROOT / "docs" / "customizing-decks.md"
HANDOUTS_MD = ROOT / "docs" / "handouts" / "README.md"
SITE = yaml.safe_load((ROOT / "library" / "site.yaml").read_text())

LEVELS = {
    "101": ("Introduction", "No code. For people meeting MONAI for the first time."),
    "201": ("How MONAI works", "Each project's architecture, with short code snippets."),
    "301": ("Build with MONAI", "A workshop that walks through real code."),
    "401": ("Deep dives", "Talks of about 40 minutes on one topic each, with working code."),
    # Short standalone talks (recipes with `level: topic`); the tile shows the recipe's `tile`, or the title's initial.
    "topic": ("Topic talks", "Talks of about 20 minutes on one question, with working code."),
    # Decks made in a copy of the repository with tools/new_deck.py (recipes with `level: custom`, or standalone).
    "custom": ("Custom decks", "Made from slides of the decks above with tools/new_deck.py."),
}

e = html.escape


META_TITLE_RE = re.compile(r"export const meta: SlideMeta = \{\s*title: '((?:[^'\\]|\\.)*)'")


def decks() -> list[dict]:
    out = []
    for rp in sorted(RECIPES.glob("*.yaml")):
        r = yaml.safe_load(rp.read_text())
        idx = SLIDES / r["id"] / "index.tsx"
        if not idx.exists():
            continue
        r["pages"] = len(parse_default_array(idx.read_text()))
        r["level"] = str(r.get("level", "topic"))
        out.append(r)
    # Standalone decks (tools/new_deck.py --standalone) have no recipe; list them with the custom decks.
    have = {r["id"] for r in out}
    for idx in sorted(SLIDES.glob("*/index.tsx")):
        if idx.parent.name in have:
            continue
        text = idx.read_text()
        m = META_TITLE_RE.search(text)
        title = re.sub(r"\\(.)", r"\1", m.group(1)) if m else idx.parent.name
        out.append({"id": idx.parent.name, "title": title, "level": "custom", "pages": len(parse_default_array(text))})
    for r in out:
        name = r["title"].split(" · ", 1)
        r["short"] = name[1] if len(name) == 2 else r["title"]
    return out


# Drifting points joined to their neighbours, like the decks' network backgrounds. Every point links to at least its
# nearest neighbour, so there are no stray dots. Pauses off screen or in a hidden tab; skipped for reduced motion.
NETWORK_JS = """
(() => {
  const c = document.querySelector('.hero canvas.net');
  if (!c) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { c.remove(); return; }
  const ctx = c.getContext('2d');
  let w = 0, h = 0, pts = [], raf = 0, onScreen = true;
  const LINK = 160;
  function reset() {
    const r = c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(24, Math.min(90, Math.round((w * h) / 15000)));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3 }));
  }
  function line(a, b, alpha) {
    ctx.strokeStyle = 'rgba(152, 217, 213, ' + alpha.toFixed(3) + ')';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function frame() {
    raf = 0;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      let nearest = -1, nd = Infinity;
      for (let j = 0; j < pts.length; j++) {
        if (i === j) continue;
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < nd) { nd = d; nearest = j; }
        if (j > i && d < LINK) line(pts[i], pts[j], (1 - d / LINK) * 0.38);
      }
      if (nd >= LINK && nearest >= 0) line(pts[i], pts[nearest], 0.12);
    }
    ctx.fillStyle = 'rgba(152, 217, 213, 0.75)';
    for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
    if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const go = () => { if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame); };
  reset();
  new ResizeObserver(() => { reset(); go(); }).observe(c);
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; go(); }).observe(c);
  document.addEventListener('visibilitychange', go);
  go();
})();
"""

# Highlights the level in the sidebar whose section is on screen.
SPY_JS = """
(() => {
  const links = [...document.querySelectorAll('.side a[data-lv]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const set = (lv) => links.forEach((a) => a.classList.toggle('on', a.dataset.lv === lv));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) set(en.target.dataset.lv); });
  }, { rootMargin: '-35% 0px -60% 0px' });
  document.querySelectorAll('section.level').forEach((s) => io.observe(s));
})();
"""

CSS = """
:root {
  --bg: #F3F7F9; --surface: #FFFFFF; --surface-2: #E6F3F7; --ink: #0E1726; --soft: #334155; --muted: #5B6B7F;
  --rule: #D8E3EA; --accent: #007E76; --accent-bg: #DDF4F1; --teal: #00C0B5; --deep: #033F54; --btn: #046B70;
  --btn-ink: #FFFFFF; --shadow: rgba(14, 23, 38, 0.08);
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #0B1120; --surface: #131C31; --surface-2: #17243D; --ink: #E6EEF6; --soft: #C3D0DE; --muted: #8DA2BB;
          --rule: #26344F; --accent: #4FD8CE; --accent-bg: rgba(0, 192, 181, 0.14); --deep: #062B3A; --btn: #00C0B5;
          --btn-ink: #04262F; --shadow: rgba(0, 0, 0, 0.3); color-scheme: dark; }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body { margin: 0; background: var(--bg); color: var(--ink); font: 17px/1.6 "Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif; }
a { color: var(--accent); text-underline-offset: 3px; }
a:focus-visible, .btn:focus-visible { outline: 3px solid var(--teal); outline-offset: 3px; border-radius: 6px; }
.wrap { max-width: 1200px; margin: 0 auto; padding-inline: 24px; }
h1, h2, h3 { line-height: 1.15; text-wrap: balance; margin: 0; }
.mono, .meta { font-family: "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace; }

/* Hero */
.hero { position: relative; overflow: hidden; color: #fff; background: linear-gradient(120deg, #022B3A 0%, #033F54 40%, #05789E 80%, #0A9C95 100%); }
.hero canvas.net { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hero .wrap { position: relative; padding-block: 28px 44px; }
.topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.topbar img { height: 36px; display: block; }
.topbar nav { display: flex; gap: 22px; font-size: 15px; }
.topbar nav a { color: rgba(255,255,255,0.85); text-decoration: none; }
.topbar nav a:hover { color: #fff; text-decoration: underline; }
.eyebrow { margin-top: 40px; font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #98D9D5; }
.hero h1 { margin-top: 10px; font-size: clamp(40px, 5.6vw, 64px); letter-spacing: -0.02em; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 16px; }
.chip { display: inline-block; font: 700 13px/1 "Atkinson Hyperlegible", system-ui, sans-serif; letter-spacing: 0.06em; text-transform: uppercase; padding: 7px 12px; border-radius: 999px; background: #00C0B5; color: #04262F; }
.lede { margin: 14px 0 0; max-width: 64ch; font-size: 19px; color: rgba(255,255,255,0.9); }
.ctas { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px; }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 18px; border-radius: 10px; font-weight: 700; font-size: 15.5px; text-decoration: none; white-space: nowrap; transition: transform 0.15s, background 0.15s; }
.btn:hover { transform: translateY(-1px); }
.btn.primary { background: #00C0B5; color: #04262F; }
.btn.ghost { color: #fff; border: 1.5px solid rgba(255,255,255,0.5); }
.btn.ghost:hover { background: rgba(255,255,255,0.1); }
.btn.solid { background: var(--btn); color: var(--btn-ink); }
@media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }

/* Sidebar + list */
.layout { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 40px; padding-block: 36px 24px; }
.layout > *, .side > div { min-width: 0; }
.side { position: sticky; top: 20px; align-self: start; display: grid; gap: 18px; }
.side h2 { font-size: 15px; letter-spacing: 0.04em; color: var(--ink); }
.side nav { display: grid; gap: 4px; margin-top: 10px; }
.side nav a { display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: baseline; gap: 4px; padding: 9px 12px; border-radius: 10px; color: var(--soft); text-decoration: none; border-left: 3px solid transparent; }
.side nav a:hover { background: var(--surface); }
.side nav a.on { background: var(--accent-bg); color: var(--ink); border-left-color: var(--teal); }
.side nav .lv { font: 600 14px/1.4 "JetBrains Mono", ui-monospace, monospace; color: var(--accent); }
.side nav .nm { font-size: 15.5px; font-weight: 700; line-height: 1.35; }
.side nav .mt { grid-column: 2; font-size: 12.5px; color: var(--muted); }
.hint { display: flex; gap: 12px; align-items: flex-start; padding: 14px; border-radius: 12px; background: var(--surface-2); font-size: 14px; line-height: 1.45; color: var(--soft); }
.key { flex: none; display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 7px; background: var(--surface); border: 1px solid var(--rule); box-shadow: 0 2px 0 var(--rule); font: 700 14px/1 "JetBrains Mono", ui-monospace, monospace; color: var(--ink); }
.side .guide-link { font-size: 14.5px; font-weight: 700; }

section.level { scroll-margin-top: 20px; }
section.level + section.level { margin-top: 44px; }
.sec-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 14px; padding-bottom: 12px; margin-bottom: 14px; border-bottom: 2px solid var(--rule); }
.sec-head h2 { font-size: 28px; }
.sec-head h2 .lv { font-family: "JetBrains Mono", ui-monospace, monospace; color: var(--accent); font-weight: 600; margin-right: 10px; }
.sec-head p { margin: 0; color: var(--muted); font-size: 15.5px; }

.row { display: grid; grid-template-columns: 84px minmax(0, 1fr) 170px; gap: 22px; align-items: center; padding: 20px 22px; border-radius: 16px; background: var(--surface); border: 1px solid var(--rule); box-shadow: 0 14px 30px -26px var(--shadow); }
.row + .row { margin-top: 12px; }
.tile { width: 84px; height: 84px; border-radius: 14px; display: grid; place-items: center; background: linear-gradient(140deg, #022B3A, #033F54 45%, #05789E 85%, #0A9C95); }
.tile span { font: 700 34px/1 "Atkinson Hyperlegible", system-ui, sans-serif; color: transparent; -webkit-text-stroke: 1.6px #98D9D5; letter-spacing: -0.02em; }
.tile.vol span { font-size: 50px; -webkit-text-stroke-width: 2px; }
.info { min-width: 0; display: grid; gap: 10px; }
.info .meta { font-size: 13px; font-weight: 600; color: var(--accent); }
.info h3 { font-size: 21px; margin-top: 2px; }
.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 26px; margin: 0; }
.facts div { min-width: 0; }
.facts dt { font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.facts dd { margin: 2px 0 0; font-size: 15px; line-height: 1.5; color: var(--soft); }
.small { font-size: 13.5px; color: var(--muted); line-height: 1.5; }
.small b { color: var(--soft); font-weight: 700; }
.acts { display: grid; gap: 10px; justify-items: stretch; align-self: center; padding-left: 22px; border-left: 1px solid var(--rule); }
.acts a.sub { text-align: center; font-size: 14.5px; font-weight: 700; }

.note { margin-top: 12px; padding: 16px 20px; border-radius: 14px; background: var(--surface-2); font-size: 15px; color: var(--soft); }
.band { margin-top: 44px; border-radius: 16px; padding: 26px 28px; background: var(--surface); border: 1px solid var(--rule); display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 18px; align-items: center; }
.band h2 { font-size: 22px; }
.band p { margin: 6px 0 0; color: var(--soft); max-width: 70ch; font-size: 15.5px; }

footer { padding-block: 18px 40px; color: var(--muted); font-size: 13.5px; }
footer .wrap { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; border-top: 1px solid var(--rule); padding-top: 18px; }

/* Guide pages */
.hero.compact .wrap { padding-block: 28px 40px; }
.article { max-width: 760px; margin: 0 auto; padding: 40px 24px 24px; }
.article h1 { display: none; }
.article h2 { font-size: 25px; margin: 40px 0 12px; }
.article p, .article li { color: var(--soft); }
.article strong { color: var(--ink); }
.article ul, .article ol { padding-left: 22px; display: grid; gap: 8px; }
.article h2 { scroll-margin-top: 20px; }
.article code { font: 600 0.86em/1.4 "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace; background: var(--surface-2); padding: 1px 5px; border-radius: 5px; overflow-wrap: anywhere; }
.article pre { margin: 16px 0; padding: 14px 16px; border-radius: 12px; background: #0E1A2E; color: #E6EEF6; overflow-x: auto; font-size: 15px; line-height: 1.55; }
.article pre code { background: none; padding: 0; color: inherit; font-weight: 500; overflow-wrap: normal; }
.article table { width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 15px; }
.article th, .article td { text-align: left; vertical-align: top; padding: 10px 12px; border-bottom: 1px solid var(--rule); color: var(--soft); }
.article th { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.article td:first-child { color: var(--ink); font-weight: 700; }
@media (max-width: 640px) {
  .article table, .article thead, .article tbody, .article tr, .article td { display: block; }
  .article thead { display: none; }
  .article tr { padding: 10px 0; border-bottom: 1px solid var(--rule); }
  .article td { border: 0; padding: 2px 0; }
}
.decklist { display: grid; gap: 12px; margin: 18px 0; }
.deckrow { padding: 16px 18px; border-radius: 12px; background: var(--surface); border: 1px solid var(--rule); }
.deckrow .dt { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 14px; }
.deckrow .dt a { font-weight: 700; font-size: 17px; }
.deckrow .meta { font-size: 13px; color: var(--accent); font-weight: 600; }
.deckrow p { margin: 6px 0 0; font-size: 15px; }
.deckrow b { display: inline-block; min-width: 76px; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }

@media (max-width: 960px) {
  .layout { grid-template-columns: minmax(0, 1fr); gap: 20px; padding-top: 20px; }
  .side { position: sticky; top: 0; z-index: 3; margin-inline: -24px; padding: 10px 24px; background: var(--bg); border-bottom: 1px solid var(--rule); gap: 0; }
  .side h2, .side .hint, .side .guide-link { display: none; }
  .side nav { margin: 0; display: flex; gap: 6px; overflow-x: auto; }
  .side nav a { flex: none; grid-template-columns: auto auto; gap: 8px; padding: 7px 12px; border-left: 0; border: 1px solid var(--rule); border-radius: 999px; }
  .side nav .mt { display: none; }
  .row { grid-template-columns: 64px minmax(0, 1fr); }
  .tile { width: 64px; height: 64px; }
  .tile span { font-size: 26px; }
  .tile.vol span { font-size: 38px; }
  .acts { grid-column: 1 / -1; grid-template-columns: auto auto; justify-content: start; align-items: center; padding: 14px 0 0; border-left: 0; border-top: 1px solid var(--rule); }
  .band { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 560px) {
  .wrap { padding-inline: 16px; }
  .side { margin-inline: -16px; padding-inline: 16px; }
  .topbar nav { display: none; }
  .facts { grid-template-columns: minmax(0, 1fr); }
  .row { padding: 16px; gap: 14px; }
}
"""


def page(title: str, robots: str, body: str, scripts: str = NETWORK_JS) -> str:
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />{robots}
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{e(title)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=JetBrains+Mono:wght@600&display=swap" />
    <style>{CSS}</style>
  </head>
  <body>
{body}
    <script>{scripts}</script>
  </body>
</html>
"""


def topbar(root: str) -> str:
    return (
        f'<div class="topbar"><a href="{root}"><img src="{root}brand/monai-logo-white.svg" alt="MONAI" /></a>'
        f'<nav><a href="{root}#decks">Decks</a><a href="{root}{SITE["guide_path"]}">Presenting MONAI</a>'
        f'<a href="{root}{SITE["customize_path"]}">Make your own</a>'
        '<a href="https://project-monai.github.io">project-monai.github.io</a></nav></div>'
    )


def row(d: dict, tile: str, vol: bool = False, big: bool = False) -> str:
    facts = []
    for key, name in (("audience", "For"), ("outcome", "Afterwards, people can")):
        if d.get(key):
            facts.append(f"<div><dt>{name}</dt><dd>{e(d[key])}</dd></div>")
    extra = []
    if d.get("prerequisites"):
        extra.append(f"<b>Assumes</b> {e(d['prerequisites'])}")
    if d.get("call_to_action"):
        extra.append(f"<b>Ends with</b> {e(d['call_to_action'])}")
    title = d["short"].replace(": ", " · ", 1) if vol else d["short"]
    meta = f"{d['pages']} slides" + (f" · {e(d['length'])}" if d.get("length") else "")
    handouts = f'<a class="sub" href="./{SITE["handouts_path"]}">Handouts</a>' if d.get("handouts") else ""
    return f"""
        <article class="row">
          <div class="tile{' vol' if vol or big else ''}" aria-hidden="true"><span>{e(tile)}</span></div>
          <div class="info">
            <div><div class="meta">{meta}</div><h3>{e(title)}</h3></div>
            <dl class="facts">{"".join(facts)}</dl>
            <div class="small">{" · ".join(extra)}</div>
          </div>
          <div class="acts"><a class="btn solid" href="./s/{d["id"]}/">Open deck</a>{handouts}</div>
        </article>"""


def landing(robots: str) -> str:
    ds = decks()
    by = {lvl: [d for d in ds if d["level"] == lvl] for lvl in LEVELS}
    side, sections = [], []
    for lvl, (label, desc) in LEVELS.items():
        mine = by[lvl]
        if not mine:
            continue
        if lvl == "401":
            meta = f"{len(mine)} volumes · {sum(d['pages'] for d in mine)} slides"
            rows = "".join(row(d, d["id"].rsplit("-", 1)[-1].upper(), vol=True) for d in mine)
            rows += ('\n        <div class="note">Each volume is one talk in four or five sections. Every section starts '
                     'with a divider whose speaker notes give its timing, so you can also present a single section. '
                     'Volumes A to E are adapted from the MONAI Core course (not yet published), with code checked '
                     'against MONAI 1.6.1. Slides the talks leave out stay in the library, and '
                     '<a href="./customizing/">tools/new_deck.py</a> can add them back.</div>')
        elif lvl == "topic":
            meta = f"{len(mine)} talk{'s' if len(mine) > 1 else ''} · {sum(d['pages'] for d in mine)} slides"
            rows = "".join(row(d, str(d.get("tile") or d["short"][0]).upper(), big=True) for d in mine)
        elif lvl == "custom":
            meta = f"{len(mine)} deck{'s' if len(mine) > 1 else ''}"
            rows = "".join(row(d, "+") for d in mine)
        else:
            meta = f"{mine[0]['pages']} slides · {mine[0].get('length', '')}"
            rows = "".join(row(d, lvl) for d in mine)
        tag = {"custom": "+", "topic": "T"}.get(lvl, lvl)
        side.append(f'<a href="#level-{lvl}" data-lv="{lvl}"><span class="lv">{tag}</span><span class="nm">{e(label)}</span>'
                    f'<span class="mt">{e(meta)}</span></a>')
        sections.append(f"""
      <section class="level" id="level-{lvl}" data-lv="{lvl}">
        <div class="sec-head"><h2><span class="lv">{tag}</span>{e(label)}</h2><p>{e(desc)}</p></div>{rows}
      </section>""")
    guide, custom = SITE["guide_path"], SITE["customize_path"]
    body = f"""    <header class="hero">
      <canvas class="net" aria-hidden="true"></canvas>
      <div class="wrap">
        {topbar("./")}
        <div class="eyebrow">Project MONAI · community decks</div>
        <h1>{e(SITE["title"])} <span class="chip">beta</span></h1>
        <p class="lede">Presenter-ready talks about MONAI, from a 30-minute introduction to deep dives from the MONAI Core course. All of them are built from one section library, and anyone can present them.</p>
        <div class="ctas"><a class="btn primary" href="#level-101">Start with 101</a><a class="btn ghost" href="./{guide}">How to present MONAI</a><a class="btn ghost" href="./{custom}">Make your own version</a></div>
      </div>
    </header>
    <div class="wrap layout" id="decks">
      <aside class="side">
        <div><h2>Browse by level</h2><nav aria-label="Deck levels">{"".join(side)}</nav></div>
        <div class="hint"><span class="key">P</span><span>Press P in any deck to open presenter view, with speaker notes, the next slide and a timer.</span></div>
        <div class="hint"><span class="key" aria-hidden="true">{DOWNLOAD_ICON}</span><span>To cut a deck, download it as a PPTX from the download icon at the top right, then delete the slides you don't need. <a href="./{custom}">More ways</a></span></div>
        <a class="guide-link" href="./{guide}">Read the presenter guide</a>
      </aside>
      <main>{"".join(sections)}
        <aside class="band">
          <div><h2>Presenting MONAI</h2><p>Anyone can present these decks. The guide covers picking a deck, adapting it, the key messages, and what not to claim on the project's behalf.</p></div>
          <a class="btn solid" href="./{guide}">Read the guide</a>
        </aside>
        <aside class="band">
          <div><h2>Make your own version</h2><p>Download any deck as a PPTX and delete the slides you don't need. To combine slides from several decks and keep the MONAI look, copy the repository and pick slides by number with one command.</p></div>
          <a class="btn solid" href="./{custom}">See how</a>
        </aside>
      </main>
    </div>
    <footer><div class="wrap"><span>Built from the deck library's recipes. MONAI is © the MONAI Consortium, Apache 2.0. Model weights carry their own licences.</span><a href="https://project-monai.github.io">project-monai.github.io</a></div></footer>"""
    return page(SITE["title"], robots, body, NETWORK_JS + SPY_JS)


# The viewer's download icon (lucide "download"), drawn in the sidebar hint so people know what to look for.
DOWNLOAD_ICON = ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
                 'stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>'
                 '<path d="m7 10 5 5 5-5"/></svg>')

# Links between the markdown docs, and to repository files, rewritten for the website.
DOC_LINKS = {
    "presenting-monai.md": "../" + SITE["guide_path"],
    "customizing-decks.md": "../" + SITE["customize_path"],
    "handouts/README.md": "../" + SITE["handouts_path"],
    "../README.md": SITE["repo_url"] + "#readme",
    "../AGENTS.md": SITE["repo_url"] + "/blob/main/AGENTS.md",
}


def doc_page(md_path: Path, eyebrow: str, robots: str, swap: dict[str, str] | None = None) -> str:
    """A docs/*.md file as a site page one level below the root (e.g. presenting/)."""
    md = md_path.read_text()
    content = markdown.markdown(md, extensions=["tables", "fenced_code", "toc"])
    for old, new in (swap or {}).items():
        content = content.replace(old, new)
    for old, new in DOC_LINKS.items():
        content = content.replace(f'href="{old}"', f'href="{new}"')
    title = md.splitlines()[0].lstrip("# ").strip()
    body = f"""    <header class="hero compact">
      <canvas class="net" aria-hidden="true"></canvas>
      <div class="wrap">
        {topbar("../")}
        <div class="eyebrow">{eyebrow}</div>
        <h1>{e(title)}</h1>
      </div>
    </header>
    <main class="article">
{content}
      <p style="margin-top:40px"><a href="../">Back to the decks</a></p>
    </main>
    <footer><div class="wrap"><span>MONAI is © the MONAI Consortium, Apache 2.0. Model weights carry their own licences.</span><a href="https://project-monai.github.io">project-monai.github.io</a></div></footer>"""
    return page(f"{title} · {SITE['title']}", robots, body)


def guide(robots: str) -> str:
    items = []
    for d in sorted(decks(), key=lambda d: (d["level"], d["id"])):
        items.append(
            f'<div class="deckrow"><div class="dt"><a href="../s/{d["id"]}/">{e(d["title"])}</a>'
            f'<span class="meta">{d["pages"]} slides · {e(d.get("length", ""))}</span></div>'
            f'<p><b>For</b> {e(d.get("audience", ""))}</p><p><b>Assumes</b> {e(d.get("prerequisites", ""))}</p></div>'
        )
    deck_list = f'<div class="decklist">{"".join(items)}</div>'
    return doc_page(GUIDE_MD, "Presenter guide · draft for the MONAI Outreach, Adoption &amp; Education WG", robots,
                    {"<p>{{decks}}</p>": deck_list})


def customizing(robots: str) -> str:
    return doc_page(CUSTOMIZE_MD, "Cut, combine and change the decks", robots)


def handouts(robots: str) -> str:
    return doc_page(HANDOUTS_MD, "Handouts", robots)
