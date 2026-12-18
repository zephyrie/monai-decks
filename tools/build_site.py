"""Build the deck as a static website that any static host can serve.

    uv run tools/build_site.py --base /monai-decks/                  # GitHub Pages project site
    uv run tools/build_site.py --base /monai-decks/ --refresh-stats --noindex --out _site

What it does on top of `open-slide build`:

* builds under a sub-path (`--base`) with the deck browser turned off
  (see open-slide.config.ts, which reads OPEN_SLIDE_BASE);
* copies the app's index.html to every deck route (`s/<id>/` and
  `s/<id>/presenter/`) so deep links work on hosts without SPA rewrites,
  and adds a 404.html fallback for anything else;
* turns the site root into a landing page that lists every deck by level with its brief, and adds the presenter
  guide, the page on making your own version and the handouts page with its files (all from tools/site_pages.py;
  the build stops if a handout no longer matches its slide), or makes the root a redirect when there is only one
  deck (or `--slide` names one);
* adds `.nojekyll` so GitHub Pages serves the files as-is;
* with `--noindex`, asks search engines not to index any page (a robots meta tag in every HTML file; a robots.txt
  under a sub-path would be ignored).

Run `npx open-slide preview` or any static server on the output to check it.
"""

from __future__ import annotations

import argparse
import html
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import handouts  # noqa: E402
import site_pages  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SLIDES = ROOT / "slides"

def slide_ids() -> list[str]:
    return sorted(p.parent.name for p in SLIDES.glob("*/index.tsx"))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", default="/", help="URL sub-path the site is served from, e.g. /monai-decks/")
    ap.add_argument("--out", default="dist", help="output directory (default: dist)")
    ap.add_argument("--slide", help="deck the site root redirects to (default: the only deck)")
    ap.add_argument("--refresh-stats", action="store_true", help="run tools/refresh_stats.py first")
    ap.add_argument("--title", default="MONAI Decks", help="title of the site root page")
    ap.add_argument("--noindex", action="store_true", help="ask search engines not to index the site")
    args = ap.parse_args()

    base = "/" + args.base.strip("/") + "/" if args.base.strip("/") else "/"
    out = (ROOT / args.out).resolve()
    ids = slide_ids()
    default = args.slide or (ids[0] if len(ids) == 1 else None)
    if not ids:
        sys.exit("no slides found under slides/")

    if args.refresh_stats:
        # A failed source keeps its last committed value, so this never breaks the build.
        subprocess.run([sys.executable, str(ROOT / "tools" / "refresh_stats.py")], cwd=ROOT, check=False)

    env = {**os.environ, "OPEN_SLIDE_BASE": base} if base != "/" else dict(os.environ)
    if out.exists():
        shutil.rmtree(out)
    subprocess.run(["npx", "open-slide", "build", "--out-dir", str(out)], cwd=ROOT, env=env, check=True)

    app = (out / "index.html").read_text()
    robots = '\n    <meta name="robots" content="noindex, nofollow" />' if args.noindex else ""
    if robots:
        app = app.replace("<head>", "<head>" + robots, 1)
        (out / "index.html").write_text(app)
    for slide in ids:
        for route in (f"s/{slide}", f"s/{slide}/presenter"):
            (out / route).mkdir(parents=True, exist_ok=True)
            (out / route / "index.html").write_text(app)
    (out / "404.html").write_text(app)
    (out / ".nojekyll").write_text("")
    if base != "/":
        # The deck browser is off in this build: send the root to the one deck, or show the landing page and the
        # presenter guide (tools/site_pages.py).
        if default:
            (out / "index.html").write_text(REDIRECT.format(slide=default, title=args.title, robots=robots))
        else:
            (out / "index.html").write_text(site_pages.landing(robots))
            for path, render in ((site_pages.SITE["guide_path"], site_pages.guide),
                                 (site_pages.SITE["customize_path"], site_pages.customizing),
                                 (site_pages.SITE["handouts_path"], site_pages.handouts)):
                (out / path).mkdir(parents=True, exist_ok=True)
                (out / path / "index.html").write_text(render(robots))
            # The handout files themselves, which must still match their slides.
            if stale := handouts.stale():
                raise SystemExit(f"handouts out of date: {', '.join(stale)} (run uv run tools/handouts.py)")
            for f in handouts.HANDOUTS:
                shutil.copy(handouts.OUT / f, out / site_pages.SITE["handouts_path"] / f)
            (out / "brand").mkdir(exist_ok=True)
            for logo in ("monai-logo-white.svg", "monai-logo-color.svg"):
                shutil.copy(ROOT / "assets" / "brand" / logo, out / "brand" / logo)

    print(f"site ready: {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}  (base {base})")
    for slide in ids:
        print(f"  {base}s/{slide}/            deck")
        print(f"  {base}s/{slide}/presenter/  presenter view")
    return 0


if __name__ == "__main__":
    sys.exit(main())
