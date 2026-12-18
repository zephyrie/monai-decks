"""Extract embedded images (and optional page renders) from the reference PDFs.

Output goes to reference/extracted/<deck>/ (git-ignored). Pick the images you
want and copy them into slides/<id>/assets/: see README "Assets".

    uv run tools/extract_pdf_assets.py            # images only
    uv run tools/extract_pdf_assets.py --pages    # also render every page as PNG
"""

from __future__ import annotations

import argparse
import hashlib
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
REFERENCE = ROOT / "reference"
OUT = REFERENCE / "extracted"
MIN_SIDE = 96  # skip icons / bullets smaller than this (px)


def slug(pdf: Path) -> str:
    return "".join(c if c.isalnum() else "-" for c in pdf.stem.lower()).strip("-")


def extract(pdf: Path, render_pages: bool, dpi: int) -> None:
    doc = pymupdf.open(pdf)
    dest = OUT / slug(pdf)
    dest.mkdir(parents=True, exist_ok=True)
    seen: set[str] = set()
    count = 0
    for page in doc:
        for img in page.get_images(full=True):
            xref = img[0]
            info = doc.extract_image(xref)
            if not info or min(info["width"], info["height"]) < MIN_SIDE:
                continue
            digest = hashlib.sha1(info["image"]).hexdigest()[:10]
            if digest in seen:
                continue
            seen.add(digest)
            ext = info["ext"]
            # Images with an alpha mask come out without it; re-render via Pixmap.
            if img[1]:  # smask xref
                pix = pymupdf.Pixmap(doc, xref)
                if not pix.alpha:
                    if pix.colorspace and pix.colorspace.n > 3:
                        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
                    try:
                        pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, img[1]))
                    except Exception:  # mask size mismatch etc.: keep opaque
                        pass
                data, ext = pix.tobytes("png"), "png"
            else:
                data = info["image"]
            name = f"p{page.number + 1:02d}_{digest}_{info['width']}x{info['height']}.{ext}"
            (dest / name).write_bytes(data)
            count += 1
        if render_pages:
            pages_dir = dest / "pages"
            pages_dir.mkdir(exist_ok=True)
            page.get_pixmap(dpi=dpi).save(pages_dir / f"page-{page.number + 1:02d}.png")
    print(f"{pdf.name}: {count} images -> {dest.relative_to(ROOT)}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pages", action="store_true", help="also render each page to PNG")
    ap.add_argument("--dpi", type=int, default=72, help="page render DPI (default 72 = 960x540)")
    args = ap.parse_args()
    for pdf in sorted(REFERENCE.glob("*.pdf")):
        extract(pdf, args.pages, args.dpi)


if __name__ == "__main__":
    main()
