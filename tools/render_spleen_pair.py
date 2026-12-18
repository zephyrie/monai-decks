#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "torch>=2.8",
#   "monai[nibabel,ignite,huggingface_hub,requests]==1.6.1",
#   "numpy<3",
#   "scipy",
#   "pillow",
# ]
# [tool.uv]
# index-strategy = "first-index"
# [[tool.uv.index]]
# name = "pytorch-cu128"
# url = "https://download.pytorch.org/whl/cu128"
# explicit = true
# [tool.uv.sources]
# torch = { index = "pytorch-cu128" }
# ///
"""Run the pretrained spleen_ct_segmentation Bundle on one MSD Task09 case and
render the CT / CT + predicted spleen pair used by the Core walkthrough.

    CUDA_VISIBLE_DEVICES=0 uv run tools/render_spleen_pair.py
    uv run tools/render_spleen_pair.py --data-dir ~/.cache/monai-core-course/Task09_Spleen \\
        --bundle-dir ~/.cache/monai-core-course/bundles

Pipeline
  1. Bundle: spleen_ct_segmentation from the MONAI Model Zoo, downloaded with
     monai.bundle.download (skipped if --bundle-dir already holds it), run
     through create_workflow(configs/inference.json), the same API as the
     walkthrough's Step 6. Its train.json holds out the last nine Task09 training
     images (sorted by file name) for validation; the default case is one of them.
  2. Data: Medical Segmentation Decathlon Task09_Spleen (CC-BY-SA 4.0).
  3. Render: the axial slice with the largest predicted spleen area, W400/L40,
     radiological orientation, on the deck's navy. Left: CT. Right: the same
     pixels with the predicted spleen. Prints the Dice against the dataset label.

Writes assets/img/spleen-ct-pred-pair.jpg (1140 x 748).
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

BUNDLE = "spleen_ct_segmentation"
VALIDATION = ["spleen_56", "spleen_59", "spleen_6", "spleen_60", "spleen_61", "spleen_62", "spleen_63", "spleen_8", "spleen_9"]
SPLEEN = (0x2E, 0xC4, 0xB6)  # deck teal
OUT_WH = (1140, 748)


def predict(bundle_root: Path, image: Path, out_dir: Path) -> Path:
    from monai.bundle import create_workflow

    wf = create_workflow(
        config_file=str(bundle_root / "configs" / "inference.json"),
        workflow_type="infer",
        bundle_root=str(bundle_root),
        dataset_dir=str(image.parent.parent),
        datalist=[str(image)],
        output_dir=str(out_dir),
        **{"dataloader#num_workers": 0},  # one case; also avoids shared-memory limits in sandboxes
    )
    wf.run()
    wf.finalize()
    hits = sorted(out_dir.rglob(f"{image.name.removesuffix('.nii.gz')}_*.nii.gz"))  # SaveImaged: <case>/<case>_trans.nii.gz
    if not hits:
        raise FileNotFoundError(f"no prediction written under {out_dir}")
    return hits[0]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--case", default="spleen_61", choices=VALIDATION, help="a case the Bundle's train.json holds out")
    ap.add_argument("--cache-dir", type=Path, default=Path.home() / ".cache" / "monai-decks")
    ap.add_argument("--data-dir", type=Path, help="an existing Task09_Spleen folder (default: download into --cache-dir)")
    ap.add_argument("--bundle-dir", type=Path, help="a folder that holds spleen_ct_segmentation (default: --cache-dir/bundles)")
    ap.add_argument("--out", type=Path, default=ROOT / "assets" / "img" / "spleen-ct-pred-pair.jpg")
    args = ap.parse_args()

    import nibabel as nib
    import numpy as np
    from PIL import Image

    from render_nv_segment import BG, axial, body_mask_3d, crop_box, fetch_data, render_slice

    if args.data_dir:
        image = args.data_dir / "imagesTr" / f"{args.case}.nii.gz"
    else:
        image = fetch_data(args.cache_dir, args.case)
    label = image.parent.parent / "labelsTr" / image.name

    bundle_dir = args.bundle_dir or args.cache_dir / "bundles"
    bundle_root = bundle_dir / BUNDLE
    if not (bundle_root / "models" / "model.pt").exists():
        from monai.bundle import download

        download(name=BUNDLE, bundle_dir=str(bundle_dir))
    version = json.loads((bundle_root / "configs" / "metadata.json").read_text())["version"]

    pred_path = predict(bundle_root, image, args.cache_dir / "spleen-pred")

    ct_img = nib.as_closest_canonical(nib.load(image))
    ct = ct_img.get_fdata(dtype=np.float32)
    pred = (np.asarray(nib.as_closest_canonical(nib.load(pred_path)).dataobj) > 0).astype(np.uint8)
    gt = (np.asarray(nib.as_closest_canonical(nib.load(label)).dataobj) > 0).astype(np.uint8)
    assert pred.shape == ct.shape == gt.shape, (pred.shape, ct.shape, gt.shape)
    dice = 2 * float((pred & gt).sum()) / float(pred.sum() + gt.sum())

    k = int(np.argmax(pred.sum(axis=(0, 1))))
    sp = ct_img.header.get_zooms()[:3]
    px = (float(sp[1]), float(sp[0]))  # axial(): rows run along y, cols along x
    body = body_mask_3d(ct)
    hu2d, lab2d, body2d = axial(ct, k), axial(pred, k), axial(body, k)
    box = crop_box(body2d, px, margin_mm=6.0)

    gap = 28
    pw = (OUT_WH[0] - gap) // 2
    h_mm, w_mm = (box[1] - box[0]) * px[0], (box[3] - box[2]) * px[1]
    ph = min(OUT_WH[1], round(pw * h_mm / w_mm))
    kw = dict(bg=BG)
    left = render_slice(hu2d, lab2d, body2d, px, box, (pw, ph), {}, overlay=False, **kw)
    right = render_slice(hu2d, lab2d, body2d, px, box, (pw, ph), {1: SPLEEN}, alpha=0.5, contour_px=2.0, **kw)

    canvas = Image.new("RGB", OUT_WH, BG)
    y = (OUT_WH[1] - ph) // 2
    canvas.paste(left, (0, y))
    canvas.paste(right, (pw + gap, y))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(args.out, quality=92)
    print(json.dumps({
        "case": args.case, "bundle": f"{BUNDLE} {version}", "axial_index_ras": k,
        "spleen_dice_vs_label": round(dice, 3), "out": str(args.out.relative_to(ROOT)),
    }, indent=2))


if __name__ == "__main__":
    main()
