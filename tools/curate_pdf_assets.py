"""Copy the hand-picked images from reference/extracted/ into the deck.

Run tools/extract_pdf_assets.py first. The MANIFEST below is the single record
of which PDF image became which deck asset; images are downscaled to at most
MAX_W px wide so the deck stays light.

    uv run tools/extract_pdf_assets.py && uv run tools/curate_pdf_assets.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "reference" / "extracted"
DEST = ROOT / "assets" / "img"
MAX_W = 1600

REVAMP = "project-monai-deck---revamp"
V2 = "monai-deck---v2"

# (deck folder, filename prefix "p<page>_<sha10>", destination name)
MANIFEST: list[tuple[str, str, str]] = [
    # Revamp deck (Sept 2026)
    (REVAMP, "p06_d87adefee1", "btcv-multiorgan-grid.jpg"),
    (REVAMP, "p07_2e369bac04", "ct-seg-pair.jpg"),
    (REVAMP, "p08_733dbc7b20", "label-slicer.jpg"),
    # V2 deck (2022): modality imagery
    (V2, "p16_1101a40222", "mod-xray-hand.jpg"),
    (V2, "p16_66acb27628", "mod-endoscopy.jpg"),
    (V2, "p16_a7ca1c886b", "mod-pathology.jpg"),
    (V2, "p16_a9d74f30ef", "mod-ct-brain.jpg"),
    (V2, "p16_e75864fbd4", "mod-mri-sagittal.jpg"),
    (V2, "p17_1e608839ca", "mod-ct-heart-3d.jpg"),
    (V2, "p03_b335e6c311", "mod-ultrasound-3d.jpg"),
    (V2, "p03_026c5b1c55", "mod-spine-guided.jpg"),
    # V2 deck: MONAI Label viewers
    (V2, "p26_bc2a8140ae", "label-ohif.jpg"),
    (V2, "p26_ce58429556", "label-slicer-multi.jpg"),
    (V2, "p27_55aa5effe3", "label-dsa.jpg"),
    (V2, "p27_c58a68a7b2", "label-qupath.jpg"),
    (V2, "p28_5c013bc11f", "label-cvat.jpg"),
    # V2 deck: Core + Deploy figures
    (V2, "p44_68a1feefe8", "invertible-transforms.jpg"),
    (V2, "p47_e60bbb37e3", "sliding-window.jpg"),
    (V2, "p62_76d63f7e4d", "deploy-app-dag.png"),
    (V2, "p66_66e7425224", "aide-screenshot.jpg"),
    # V2 deck: testimonial headshot not on the website (2022 photo)
    (V2, "p21_deee86eb18", "quote-matthew-jolley.png"),
    # V2 deck: logo not on the current website (2022)
    (V2, "p20_e527a445a1", "logo-chop.jpg"),
]


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    missing = []
    for deck, prefix, name in MANIFEST:
        hits = sorted((SRC / deck).glob(f"{prefix}_*"))
        if not hits:
            missing.append(f"{deck}/{prefix}")
            continue
        im = Image.open(hits[0])
        if im.width > MAX_W:
            im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        out = DEST / name
        if out.suffix == ".jpg":
            im.convert("RGB").save(out, quality=85, optimize=True, progressive=True)
        else:
            im.save(out, optimize=True)
        print(f"  {name:32s} {im.width}x{im.height}  {out.stat().st_size // 1024} KB")
    if missing:
        raise SystemExit(f"missing (run extract_pdf_assets.py first): {missing}")


if __name__ == "__main__":
    main()
