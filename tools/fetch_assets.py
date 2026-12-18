"""Download brand assets used by the deck.

* MONAI logos, people headshots, partner logos and figures from the official
  website repo (github.com/Project-MONAI/project-monai.github.io, branch master).
* Brand webfonts (Atkinson Hyperlegible + JetBrains Mono, latin subset) from
  Google Fonts. They're bundled locally so the deck works offline at a venue.

    uv run tools/fetch_assets.py            # fetch anything missing
    uv run tools/fetch_assets.py --force    # re-download everything
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

import httpx
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GLOBAL = ROOT / "assets"
DECK = ROOT / "assets"
MAX_W = 1600  # deck figures are downscaled to this width
SITE_RAW = "https://raw.githubusercontent.com/Project-MONAI/project-monai.github.io/master/public/assets"

# (source path under public/assets, destination)
SITE_FILES: list[tuple[str, Path]] = [
    ("logo/MONAI-logo_white.svg", GLOBAL / "brand" / "monai-logo-white.svg"),
    ("logo/MONAI-logo_color.svg", GLOBAL / "brand" / "monai-logo-color.svg"),
    ("logo/MONAI-logo_icon-color.svg", GLOBAL / "brand" / "monai-icon-color.svg"),
    # Figures
    ("img/figures/label-use-case-radiology.png", DECK / "site" / "label-radiology.png"),
    ("img/figures/label-use-case-pathology.png", DECK / "site" / "label-pathology.png"),
    ("img/figures/label-use-case-endoscopy.png", DECK / "site" / "label-endoscopy.png"),
    ("img/figures/mayo-siemens-marketplace.jpg", DECK / "site" / "mayo-siemens-marketplace.jpg"),
    ("img/figures/mayo-case-study-figure-3-thumb.jpg", DECK / "site" / "mayo-caii-viewer.jpg"),
]

PEOPLE = [
    "stephen-aylward.png", "jorge-cardoso.jpg", "mahdi-azizian.jpg",
    "barbaros-selnur-erdal.jpg", "haris-shuaib.jpg", "elan-somasundaram.jpg",
    "nic-ma.jpg", "eric-kerfoot.png", "yun-liu.jpeg",
    "annika-reinke.jpg", "carole-sudre.jpg",
    "holger-roth.jpg", "yang-li.webp",
    "ralf-floca.png", "saad-nadeem.png", "bruce-hashemian.jpeg",
    "jayashree-kalpathy-cramer.jpg", "lee-aaron.png",
    "michael-zephyr.jpg", "supriya-thathachary.jpg",
    "tina-kapur.jpg",
    # thought leaders on the Advisory Board
    "ben-murray.png", "justin-kirby.png", "lena-maier-hein.jpg",
    "michael-baumgartner.jpg", "prerna-dogra.png", "sebastien-ourselin.png",
]
# WebP headshots are saved as JPEG, which every export target reads.
SITE_FILES += [(f"img/people/{p}", GLOBAL / "people" / p.replace(".webp", ".jpg")) for p in PEOPLE]

LOGOS = [
    "nvidia.png", "kcl.png", "nih-nci.png", "mayo-clinic.png", "mskcc.png",
    "stanford.png", "dkfz.png", "kitware.png", "siemens.png", "mercure.png",
    "guys-and-st-thomas.png", "aicentre.jpg", "mgh-bwh.png", "ucl.png",
    "vanderbilt.png", "warwick.png", "tum.png", "cas.png", "fnlcr.png",
]
SITE_FILES += [(f"img/logos/{name}", GLOBAL / "logos" / name) for name in LOGOS]

FONTS_CSS = (
    "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400"
    "&family=JetBrains+Mono:wght@400;600&display=swap"
)
# A modern UA makes Google Fonts serve woff2.
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"


def fetch(client: httpx.Client, url: str, dest: Path, force: bool) -> None:
    if dest.exists() and not force:
        return
    r = client.get(url)
    r.raise_for_status()
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(r.content)
    if url.endswith(".webp") and dest.suffix == ".jpg":
        Image.open(dest).convert("RGB").save(dest, "JPEG", quality=90)
    if dest.is_relative_to(DECK) and dest.suffix in {".png", ".jpg"}:
        shrink(dest, MAX_W)
    elif dest.is_relative_to(GLOBAL / "people"):
        shrink(dest, 400)  # headshots render at <= 110 px
    print(f"  {dest.relative_to(ROOT)}  ({dest.stat().st_size // 1024} KB)")


def shrink(path: Path, max_w: int) -> None:
    """Downscale large images in place (keeps the file's real format)."""
    im = Image.open(path)
    if im.width <= max_w:
        return
    fmt = im.format
    im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    if fmt == "JPEG":
        im.convert("RGB").save(path, "JPEG", quality=85, optimize=True, progressive=True)
    else:
        im.save(path, fmt, optimize=True)


def fetch_fonts(client: httpx.Client, force: bool) -> None:
    css = client.get(FONTS_CSS, headers={"User-Agent": UA}).text
    # Each @font-face block is preceded by a /* subset */ comment; keep latin only.
    for block in re.findall(r"/\* latin \*/\s*@font-face\s*{(.*?)}", css, re.S):
        family = re.search(r"font-family:\s*'([^']+)'", block).group(1)
        style = re.search(r"font-style:\s*(\w+)", block).group(1)
        weight = re.search(r"font-weight:\s*(\d+)", block).group(1)
        url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        if family.startswith("JetBrains"):
            name = "jetbrains-mono.woff2"  # variable font: one file covers all weights
        else:
            name = f"atkinson-{weight}{'-italic' if style == 'italic' else ''}.woff2"
        fetch(client, url, GLOBAL / "fonts" / name, force)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--force", action="store_true", help="re-download files that already exist")
    args = ap.parse_args()
    with httpx.Client(follow_redirects=True, timeout=60) as client:
        print("website assets:")
        for src, dest in SITE_FILES:
            fetch(client, f"{SITE_RAW}/{src}", dest, args.force)
        print("fonts:")
        fetch_fonts(client, args.force)


if __name__ == "__main__":
    main()
