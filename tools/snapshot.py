"""Screenshot every page of a deck for visual QA (and a contact sheet).

Needs the dev server running (`npm run dev`) and the QA dependency group:

    uv sync --group qa && uv run playwright install chromium   # once
    uv run tools/snapshot.py                    # all pages -> reference/snapshots/
    uv run tools/snapshot.py --pages 5-12       # a range
    uv run tools/snapshot.py --still            # settled render (no entrance motion)

Each page is loaded directly (`/s/<slide>?p=N`), given time for its entrance
animations to finish, and the main 1920x1080 canvas is captured. Every page is
also checked for layout defects: text clipped by an overflow:hidden box (e.g. a
code line wider than its panel), and text that leaves the canvas or crosses the
120 px side margins. Problems are printed after the run.
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def rel(path: Path) -> str:
    path = path.resolve()
    return str(path.relative_to(ROOT)) if path.is_relative_to(ROOT) else str(path)


def parse_pages(spec: str | None, total: int) -> list[int]:
    if not spec:
        return list(range(1, total + 1))
    pages: list[int] = []
    for part in spec.split(","):
        if "-" in part:
            a, b = part.split("-")
            pages += list(range(int(a), int(b) + 1))
        else:
            pages.append(int(part))
    return [p for p in pages if 1 <= p <= total]


# Runs in the page. Returns [kind, text] pairs for suspicious elements.
CHECK_JS = """(wrapper) => {
  const canvas = wrapper.querySelector('[data-osd-canvas]');
  const cr = canvas.getBoundingClientRect();
  const k = cr.width / 1920;
  const out = [];
  const full = (r) => r.width >= cr.width - 2 && r.height >= cr.height - 2;
  // 1) boxes whose content is clipped or spills out
  for (const el of canvas.querySelectorAll('*')) {
    if (el.closest('svg') || el.closest('[aria-hidden]')) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || full(r)) continue;
    const txt = (el.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 70);
    if (!txt || el.tagName === 'IMG') continue;
    const over = el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2;
    const clips = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
    const boxed = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0;
    if (over && clips) out.push(['clipped', txt]);
    else if (over && boxed) out.push(['overflows', txt]);
  }
  // 2) rendered text outside the canvas or the 120 px side margins
  const walker = document.createTreeWalker(canvas, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim();
    if (!t || n.parentElement.closest('svg, [aria-hidden]')) continue;
    const cs = getComputedStyle(n.parentElement);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (!r.width) continue;
    const left = (r.left - cr.left) / k, right = (r.right - cr.left) / k, bottom = (r.bottom - cr.top) / k;
    if (right > 1921 || bottom > 1081 || left < -1) out.push(['off-canvas', t.slice(0, 70)]);
    else if (right > 1806 || left < 114) out.push(['margin', t.slice(0, 70)]);
  }
  return out;
}"""


def contact_sheet(files: list[Path], out: Path, cols: int = 6, width: int = 480) -> None:
    ims = [Image.open(f) for f in files]
    h = round(width * 1080 / 1920)
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (width + 8), rows * (h + 30)), "white")
    draw = ImageDraw.Draw(sheet)
    for i, (im, f) in enumerate(zip(ims, files)):
        x, y = (i % cols) * (width + 8), (i // cols) * (h + 30)
        sheet.paste(im.convert("RGB").resize((width, h)), (x, y))
        draw.text((x + 4, y + h + 6), f.stem, fill=(0, 0, 0))
    sheet.save(out)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", default="http://localhost:5173")
    ap.add_argument("--slide", default="monai-301")
    ap.add_argument("--pages", help="e.g. 1-10,14 (default: all)")
    ap.add_argument("--out", default=str(ROOT / "reference" / "snapshots"))
    ap.add_argument("--wait", type=int, default=3200, help="ms to let entrance motion settle")
    ap.add_argument("--still", action="store_true", help="emulate reduced motion (settled render)")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    shots: list[Path] = []
    problems: dict[int, list[list[str]]] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(
            viewport={"width": 2400, "height": 1500},
            device_scale_factor=1,
            reduced_motion="reduce" if args.still else "no-preference",
        )
        page = ctx.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        total = 0
        for _attempt in range(5):
            page.goto(f"{args.url}/s/{args.slide}?p=1", wait_until="networkidle")
            page.wait_for_selector("[data-osd-canvas]", timeout=20000)
            page.wait_for_timeout(1500)
            # The viewer's thumbnail rail is headed "PAGES\n<count>".
            m = re.search(r"PAGES\s+(\d+)", page.inner_text("body"))
            if m:
                total = int(m.group(1))
                break
        if not total:
            raise SystemExit("could not read the page count from the viewer")
        for n in parse_pages(args.pages, total):
            handle = None
            for _attempt in range(3):  # the dev server may hot-reload mid-run
                page.goto(f"{args.url}/s/{args.slide}?p={n}", wait_until="networkidle")
                page.wait_for_selector("[data-osd-canvas]", timeout=20000)
                page.wait_for_timeout(args.wait)
                # The main canvas is the largest [data-osd-canvas] on screen.
                handle = page.evaluate_handle(
                    """() => [...document.querySelectorAll('[data-osd-canvas]')]
                        .map(el => el.parentElement)
                        .sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0]"""
                )
                if handle.as_element():
                    break
            if not handle or not handle.as_element():
                print(f"  page {n:02d}: canvas not found, skipped")
                continue
            f = out / f"page-{n:02d}.png"
            handle.as_element().screenshot(path=str(f))
            if issues := page.evaluate(CHECK_JS, handle):
                problems[n] = issues
            Image.open(f).resize((1920, 1080)).save(f)
            shots.append(f)
            print(f"  {rel(f)}")
        browser.close()
    if shots:
        sheet = out / "contact-sheet.png"
        contact_sheet(shots, sheet)
        print(f"contact sheet -> {rel(sheet)}")
    if errors:
        print("page errors:", *errors, sep="\n  ")
    if problems:
        print("layout issues:")
        for n, issues in problems.items():
            for kind, text in issues:
                print(f"  page {n:02d}  {kind:10s} {text}")
    else:
        print("layout check: no clipped or off-canvas text")


if __name__ == "__main__":
    main()
