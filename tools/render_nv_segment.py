#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "torch>=2.8",
#   "monai==1.6.1",
#   "transformers>=4.46,<5",
#   "huggingface_hub>=0.34,<1.0",
#   "safetensors",
#   "nibabel>=5",
#   "einops",
#   "numpy<3",
#   "scipy",
#   "pillow",
#   "pyvista",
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
"""Run NV-Segment-CT (formerly VISTA-3D) "segment everything" on a real CT and
render slide visuals for the MONAI workshop deck.

Self-contained: runs in its own ephemeral uv env (PEP 723 metadata above), so it
never touches the repo's pyproject / uv.lock.

    CUDA_VISIBLE_DEVICES=0 uv run tools/render_nv_segment.py
    CUDA_VISIBLE_DEVICES=0 uv run tools/render_nv_segment.py --validate          # + Dice/HD95 vs MSD ground truth
    uv run tools/render_nv_segment.py --validate --validate-cases all           # every labelled MSD case
    uv run tools/render_nv_segment.py --case spleen_11 --no-3d --no-cover       # another MSD case
    uv run tools/render_nv_segment.py --force-infer --runs 3                    # re-run + re-time the model

Pipeline
  1. Model: Hugging Face nvidia/NV-Segment-CT (weights: NVIDIA Open Model License;
     code: Apache-2.0), run with the model card's documented
     HuggingFacePipelineHelper("vista3d").init_pipeline(...) + pipe(...) API
     (revision pinned, see HF_REVISION).
  2. Data: Medical Segmentation Decathlon Task09_Spleen (CC-BY-SA 4.0), fetched
     with monai.apps.download_and_extract (md5-verified). NOTE: MSD is listed in
     the model's data_license.txt, i.e. it is part of NV-Segment-CT's training
     data -- the images are illustrative, the Dice numbers are not held-out.
  3. Automatic mode: no prompt -> the model card's 117 "everything" classes.
  4. Render (all into --out-dir):
       nv-segment-ct-panels.png       1920x1080 axial | coronal | sagittal overlays
       nv-segment-ct-axial.png        single axial overlay
       nv-segment-ct-3d.png           1200x1600 anterior-oblique surface render of the
                                      abdominal organs, vessels and skeleton that lie fully
                                      inside the scan, in a translucent body silhouette
       cover-ct-coronal.png           1240x1560 coronal CT, W400/L40, black outside the body
       cover-ct-coronal-seg.png       the same pixels + label overlay (pixel-aligned twin)
       nv-segment-ct-legend.json      label ids/names/colours actually shown
       nv-segment-ct-validation.json  (--validate) spleen Dice/HD95 vs MSD labels, organ
                                      volumes, left/right + label-dictionary checks
     2D: soft-tissue window (W400/L40), semi-transparent label fill with crisp
     contours, radiological orientation, isotropic display resampling.

Downloads/caches go to --cache-dir (outside the repo). Images + legend go to
--out-dir (default: assets/gen).
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CACHE = Path.home() / ".cache" / "monai-decks" / "nv-segment"
DEFAULT_OUT = ROOT / "assets" / "gen"

HF_REPO = "nvidia/NV-Segment-CT"
HF_REVISION = "afb51518689f71e6abb367ee6301b2cd0225c66a"  # main @ 2026-09-30; pinned for reproducibility
MSD_URL = "https://msd-for-monai.s3-us-west-2.amazonaws.com/Task09_Spleen.tar"
MSD_MD5 = "410d4a301da4e5b2f6f86ec3ddba524e"  # same hash MONAI's DecathlonDataset uses

# The model card's "segment everything" set (117 classes): 1..132 minus
# superclasses (kidney, lung, bone -> split into subclasses) and lesion/
# special classes.
EVERYTHING = sorted(
    set(range(1, 133)) - {2, 16, 18, 20, 21, 23, 24, 25, 26, 27, 128, 129, 130, 131, 132}
)

BG = (0x0B, 0x11, 0x20)  # deck navy (#0B1120)

# Slices hand-picked (from contact sheets) for the default case; other cases use
# the automatic organ-richness pick. Indices are in canonical RAS voxel space.
#   axial 108   : liver, gallbladder, stomach, pancreas + splenic vein, IVC, aorta,
#                 L adrenal, both kidneys, full T12 vertebra + cord, colon, back muscles
#   coronal 228 : liver, both kidneys, aorta, spleen, L1-L5 column, psoas, pelvis, bladder
#   sagittal 256: aorta alongside the colour-coded T/L/S spine and cord, bladder, prostate
#   cover 210   : coronal through liver, spleen, both kidneys, aorta and the T11-L4 column
PRESETS = {"spleen_53": {"axial": 108, "coronal": 228, "sagittal": 256, "cover": 210}}

# Labelled MSD Task09 cases checked by --validate (besides --case)
VALIDATE_CASES = ["spleen_10", "spleen_12", "spleen_27"]


# --------------------------------------------------------------------------- #
# Palette
# --------------------------------------------------------------------------- #
def _hex(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]


def build_palette() -> dict[int, tuple[int, int, int]]:
    """Hand-picked colours for the headline organs; families for the rest."""
    p: dict[int, str] = {
        1: "#E8765C",  # liver - terracotta
        3: "#A77BF0",  # spleen - violet
        4: "#FFD23F",  # pancreas - yellow
        5: "#3DD6B0",  # right kidney - teal
        14: "#2BB894",  # left kidney - teal (darker)
        6: "#FF4B5C",  # aorta - red
        7: "#3F7FF0",  # inferior vena cava - blue
        8: "#FF9F1C",  # right adrenal
        9: "#FF9F1C",  # left adrenal
        10: "#8BD346",  # gallbladder - green
        11: "#F28DC0",  # esophagus - pink
        12: "#F07FB0",  # stomach - pink
        13: "#F6A04D",  # duodenum - orange
        15: "#8EEBDD",  # bladder - aqua (urinary family with the kidneys)
        17: "#7FC4FF",  # portal & splenic vein - light blue
        19: "#EDC98C",  # small bowel - light tan
        62: "#E39A5B",  # colon - apricot
        57: "#9EE6CF",  # trachea
        115: "#D63A5A",  # heart
        108: "#E0566A",  # left atrial appendage
        119: "#5EA0F0",  # pulmonary vein
        125: "#3F7FF0",  # SVC
        109: "#FF4B5C",
        110: "#3F7FF0",
        111: "#3F7FF0",
        112: "#FF4B5C",
        113: "#FF4B5C",
        123: "#FF4B5C",
        124: "#FF4B5C",
        58: "#FF4B5C",  # iliac arteries
        59: "#FF4B5C",
        60: "#3F7FF0",  # iliac veins
        61: "#3F7FF0",
        121: "#FFE66D",  # spinal cord
        126: "#FF8C69",  # thyroid
        118: "#D58CFF",  # prostate
        116: "#B2F7EF",  # kidney cysts
        117: "#B2F7EF",
        114: "#B9D7DF",  # costal cartilages
        122: "#EADCBC",  # sternum
        22: "#C9B6E4",  # brain
        120: "#EADCBC",  # skull
    }
    # lung lobes: cool cyans
    for lab, c in zip(range(28, 33), ["#6FD3E8", "#4FB9D6", "#8FE0F0", "#5CC8C8", "#46A9C9"]):
        p[lab] = c
    # vertebrae C1..L5, S1: alternate two tones along a sand->gold ramp so
    # neighbouring levels are distinguishable
    vert = list(range(56, 32, -1)) + [127]  # C1 ... L5, S1 (head -> feet)
    for n, lab in enumerate(vert):
        t = n / max(1, len(vert) - 1)
        a, b = (_hex("#FBE7A1"), _hex("#F7C872")) if n % 2 == 0 else (_hex("#EDB768"), _hex("#E0904F"))
        p[lab] = "#%02X%02X%02X" % tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))
    # ribs + limb/girdle bones: ivory
    for lab in list(range(63, 87)):
        p[lab] = "#E9DDC2"
    for lab in range(87, 98):  # humerus, scapula, clavicle, femur, hip, sacrum
        p[lab] = "#E2D0AA"
    p[97] = "#D6BE92"  # sacrum
    # muscles: muted roses
    for lab in (98, 99, 100, 101, 102, 103):
        p[lab] = "#B8667A"
    for lab in (104, 105):
        p[lab] = "#A85A78"  # autochthon (erector spinae)
    for lab in (106, 107):
        p[lab] = "#C77B8E"  # iliopsoas
    out = {k: _hex(v) for k, v in p.items()}
    for lab in EVERYTHING:  # anything left gets a neutral
        out.setdefault(lab, _hex("#9AA5B1"))
    return out


# Groups used for slice selection scoring + legend grouping
MAJOR = {1, 3, 4, 5, 6, 7, 10, 12, 13, 14, 17, 8, 9}
VERTEBRAE = set(range(33, 57)) | {127}
RIBS = set(range(63, 87))
MUSCLE = set(range(98, 108))


# --------------------------------------------------------------------------- #
# Download helpers
# --------------------------------------------------------------------------- #
def fetch_model(cache: Path, revision: str | None) -> tuple[Path, str | None]:
    from huggingface_hub import HfApi, snapshot_download

    local = cache / "NV-Segment-CT"
    patterns = [
        "*.py",
        "*.json",
        "*.txt",
        "LICENSE",
        "README.md",
        "scripts/*",
        "vista3d_pretrained_model/config.json",
        "vista3d_pretrained_model/model.safetensors",
    ]
    snapshot_download(repo_id=HF_REPO, revision=revision, local_dir=local, allow_patterns=patterns)
    sha = revision
    if revision in (None, "main"):
        try:
            sha = HfApi().model_info(HF_REPO).sha
        except Exception:  # offline is fine
            pass
    return local, sha


def fetch_data(cache: Path, case: str) -> Path:
    from monai.apps import download_and_extract

    root = cache / "Task09_Spleen"
    if not root.exists():
        download_and_extract(MSD_URL, filepath=cache / "Task09_Spleen.tar", output_dir=cache, hash_val=MSD_MD5)
    for sub in ("imagesTr", "imagesTs"):
        f = root / sub / f"{case}.nii.gz"
        if f.exists():
            return f
    raise FileNotFoundError(f"{case} not found under {root}")


# --------------------------------------------------------------------------- #
# Inference (model card API)
# --------------------------------------------------------------------------- #
_PIPE: dict = {}


def run_inference(model_dir: Path, image: Path, seg_path: Path, runs: int) -> dict:
    import monai
    import nibabel as nib
    import numpy as np
    import torch
    import transformers

    # No label_prompt -> the pipeline's "segment everything" path. The pipeline's
    # default hyper_kwargs carry everything_labels=1 (a placeholder), so pass the
    # model card's 117-class list explicitly, as the MONAI bundle's inference.json does.
    hyper = {"user_prompt": 1, "everything_labels": EVERYTHING}
    if "pipe" not in _PIPE:  # load once per process (several cases with --validate)
        sys.path.insert(0, str(model_dir))
        from hugging_face_pipeline import HuggingFacePipelineHelper  # noqa: E402  (from the HF repo)

        t0 = time.perf_counter()
        helper = HuggingFacePipelineHelper("vista3d")
        _PIPE["pipe"] = helper.init_pipeline(
            str(model_dir / "vista3d_pretrained_model"),
            device=torch.device("cuda:0"),
            save_output=False,  # keep the result in memory; we write a compact uint8 NIfTI ourselves
        )
        torch.cuda.synchronize()
        _PIPE["t_load"] = time.perf_counter() - t0
    pipe, t_load = _PIPE["pipe"], _PIPE["t_load"]

    times = []
    out = None
    for _ in range(max(1, runs)):
        torch.cuda.synchronize()
        t = time.perf_counter()
        out = pipe({"image": str(image)}, hyper_kwargs=hyper)
        torch.cuda.synchronize()
        times.append(time.perf_counter() - t)
        print(f"  pipeline call: {times[-1]:.2f} s", flush=True)
    peak = torch.cuda.max_memory_allocated() / 2**30

    o = out[0] if isinstance(out, list) else out
    pred = o["pred"]
    arr = pred.detach().cpu().numpy()[0]
    arr = np.rint(np.nan_to_num(arr, nan=0))
    arr[(arr < 0) | (arr > 132)] = 0  # pipeline marks NaNs from inverse resampling as 255
    arr = arr.astype(np.uint8)
    ref = nib.load(str(image))
    if arr.shape != ref.shape:
        raise RuntimeError(f"prediction shape {arr.shape} != image {ref.shape}")
    seg_path.parent.mkdir(parents=True, exist_ok=True)
    nib.save(nib.Nifti1Image(arr, ref.affine), str(seg_path))
    present = sorted(int(v) for v in np.unique(arr) if v)
    info = {
        "model_load_s": round(t_load, 2),
        "pipeline_call_s": [round(t, 2) for t in times],
        "peak_gpu_mem_gib": round(peak, 1),
        "gpu": torch.cuda.get_device_name(0),
        "torch": torch.__version__,
        "cuda": torch.version.cuda,
        "monai": monai.__version__,
        "transformers": transformers.__version__,
        "labels_prompted": len(EVERYTHING),
        "labels_present": present,
    }
    return info


# --------------------------------------------------------------------------- #
# Rendering helpers
# --------------------------------------------------------------------------- #
def body_mask_3d(ct, hu=-400.0):
    """Patient body: largest 3D component of HU > `hu`, holes filled per axial
    slice (so lungs / bowel gas count as inside). Drops the scanner table."""
    import numpy as np
    from scipy import ndimage as ndi

    m = ct > hu
    for k in range(m.shape[2]):
        m[:, :, k] = ndi.binary_opening(m[:, :, k], iterations=2)
    lab, n = ndi.label(m)
    if n:
        sizes = np.bincount(lab.ravel())[1:]
        m = lab == (int(np.argmax(sizes)) + 1)
    for k in range(m.shape[2]):
        m[:, :, k] = ndi.binary_fill_holes(m[:, :, k])
    return m


def crop_box(body2d, px_mm, margin_mm=5.0):
    import numpy as np

    rows = np.where(body2d.any(1))[0]
    cols = np.where(body2d.any(0))[0]
    mr, mc = round(margin_mm / px_mm[0]), round(margin_mm / px_mm[1])
    return (
        max(0, rows[0] - mr),
        min(body2d.shape[0], rows[-1] + 1 + mr),
        max(0, cols[0] - mc),
        min(body2d.shape[1], cols[-1] + 1 + mc),
    )


def crop_mm(box, px_mm):
    r0, r1, c0, c1 = box
    return (r1 - r0) * px_mm[0], (c1 - c0) * px_mm[1]  # (height_mm, width_mm)


def render_slice(
    hu2d, lab2d, body2d, px_mm, box, out_wh, palette, ss=3, alpha=0.55, contour_px=1.6, smooth_mm=0.9,
    bg=BG, overlay=True,
):
    """Render one 2D slice whose rows run screen-down and cols screen-right.

    The crop `box` (in source pixels) is resampled to exactly `out_wh` output
    pixels with the physical aspect from `px_mm` (i.e. isotropic display),
    rendered at `ss`x supersampling then Lanczos-downsampled. CT is windowed
    W400/L40 and blended into the deck background (air == background); labels
    get a semi-transparent fill plus a crisp full-opacity contour. With
    overlay=False the identical grayscale base is returned (pixel-aligned twin).
    """
    import numpy as np
    from PIL import Image
    from scipy import ndimage as ndi

    r0, r1, c0, c1 = box
    hu2d, lab2d, body2d = hu2d[r0:r1, c0:c1], lab2d[r0:r1, c0:c1], body2d[r0:r1, c0:c1]
    W, H = out_wh[0] * ss, out_wh[1] * ss

    def rs(a, order):
        return ndi.zoom(a, (H / a.shape[0], W / a.shape[1]), order=order, mode="nearest", grid_mode=True)

    ct = rs(hu2d.astype(np.float32), 3)
    bmask = rs(body2d.astype(np.float32), 1) > 0.5
    v = np.clip((ct - (40 - 200)) / 400.0, 0, 1)  # W400 / L40
    v = np.where(bmask, v, 0.0)
    bgc = np.array(bg, np.float32) / 255
    rgb = bgc[None, None] * (1 - v[..., None]) + v[..., None]  # air -> background, dense -> white
    if not overlay:
        img = Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8))
        return img.resize(out_wh, Image.LANCZOS)

    # Display-only anti-aliasing of the label map (the model predicts on a
    # 1.5 mm grid that is nearest-neighbour inverted to the CT grid): lightly
    # blur each label's indicator (sigma ~0.9 mm), linearly upsample, and keep
    # the winning label where it exceeds 0.5.
    labs = [int(x) for x in np.unique(lab2d) if x]
    sig = (max(0.5, smooth_mm / px_mm[0]), max(0.5, smooth_mm / px_mm[1]))
    best = np.full((H, W), 0.5, np.float32)
    up = np.zeros((H, W), np.uint16)
    for L in labs:
        f = rs(ndi.gaussian_filter((lab2d == L).astype(np.float32), sig, mode="constant"), 1)
        sel = f > best
        up[sel] = L
        best[sel] = f[sel]
    up[~bmask] = 0

    lut = np.zeros((max(labs, default=0) + 1, 3), np.float32)
    for L in labs:
        lut[L] = np.array(palette.get(L, (154, 165, 177)), np.float32) / 255
    col = lut[up]
    fill = up > 0
    out = rgb.copy()
    out[fill] = rgb[fill] * (1 - alpha) + col[fill] * alpha

    # contour band of ~contour_px output pixels on the inside of every label boundary
    edge = np.zeros((H, W), bool)
    dv = up[:-1] != up[1:]
    dh = up[:, :-1] != up[:, 1:]
    edge[:-1] |= dv
    edge[1:] |= dv
    edge[:, :-1] |= dh
    edge[:, 1:] |= dh
    band = (ndi.distance_transform_edt(~edge) < contour_px * ss / 2) & fill
    ecol = col * 0.8 + 0.2  # a touch lighter than the fill colour
    out[band] = ecol[band]

    img = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
    return img.resize(out_wh, Image.LANCZOS)


# Radiological display conventions on a canonical RAS+ array (i -> patient
# right... i.e. +x = toward Right, +y = Anterior, +z = Superior):
def axial(v, k):  # screen-left = patient right, screen-up = anterior
    return v[::-1, ::-1, k].T


def coronal(v, j):  # screen-left = patient right, screen-up = superior
    return v[::-1, j, ::-1].T


def sagittal(v, i):  # screen-left = anterior, screen-up = superior
    return v[i, ::-1, ::-1].T


# slice selection: (weight, cross-section in cm^2 that counts as "fully shown")
# for the headline organs; everything else counts 0.5 once visible
WEIGHTS = {
    1: (3, 60), 3: (3, 15), 4: (3, 10), 5: (3, 15), 14: (3, 15), 6: (2, 3), 7: (2, 3), 10: (2, 5),
    12: (2, 20), 17: (1.5, 2), 13: (1, 4), 8: (1, 1), 9: (1, 1), 15: (2, 20), 115: (1, 40),
}


def pick_slices(seg, spacing):
    """Choose axial/coronal/sagittal indices through the organ-rich region."""
    import numpy as np

    def score(sl, px_area_mm2, vert_w=0.0):
        labs, cnt = np.unique(sl, return_counts=True)
        s, groups = 0.0, set()
        for L, c in zip(labs.tolist(), cnt.tolist()):
            if not L or c * px_area_mm2 < 80.0:  # ignore slivers
                continue
            if L in VERTEBRAE:
                s += vert_w
                groups.add("vert")
            elif L in RIBS:
                groups.add("rib")
            elif L in MUSCLE:
                groups.add("muscle")
            elif L in WEIGHTS:
                w, full = WEIGHTS[L]
                s += w * min(1.0, c * px_area_mm2 / 100.0 / full)
            else:
                s += 0.5
        return s + len(groups)

    sx, sy, sz = spacing
    ax = [score(seg[:, :, k], sx * sy) for k in range(seg.shape[2])]
    co = [score(seg[:, j, :], sx * sz, vert_w=0.3) for j in range(seg.shape[1])]
    sa = [score(seg[i, :, :], sy * sz, vert_w=0.6) for i in range(seg.shape[0])]

    def best(sc, win):
        sc = np.convolve(np.asarray(sc, float), np.ones(win) / win, mode="same")  # prefer stable plateaus
        return int(np.argmax(sc))

    return best(ax, 3), best(co, 5), best(sa, 5)


# --------------------------------------------------------------------------- #
# 3D
# --------------------------------------------------------------------------- #
# Muted, atlas-style colours for the 3D view (the 2D overlays keep the brighter
# build_palette() so labels stay legible on grayscale CT).
BONE_3D = "#E6DCC8"
ARTERY_3D, VEIN_3D = "#D64550", "#3E6FC9"
PALETTE_3D = {
    1: "#B5654A",  # liver
    3: "#8E6BBF",  # spleen
    5: "#BF8763",  # right kidney
    14: "#BF8763",  # left kidney
    8: "#D9A441",  # right adrenal gland
    9: "#D9A441",  # left adrenal gland
    4: "#D8B878",  # pancreas
    12: "#C58A92",  # stomach
    10: "#6F9A5C",  # gallbladder
    13: "#D4A39B",  # duodenum (stomach family, lighter)
    15: "#D9C68C",  # urinary bladder
    6: ARTERY_3D, 58: ARTERY_3D, 59: ARTERY_3D,  # aorta, iliac arteries
    7: VEIN_3D, 60: VEIN_3D, 61: VEIN_3D,  # IVC, iliac veins
    17: "#6B94D6",  # portal + splenic vein (lighter than the systemic veins)
    95: BONE_3D, 96: BONE_3D, 97: BONE_3D,  # hips, sacrum
    **{L: BONE_3D for L in VERTEBRAE},
}
SKIN_3D = "#C8D2E0"
# Candidates for the 3D view. Everything else (lungs, heart, ribs, costal
# cartilage, sternum, muscles, bowel, cord, ...) is left out. A candidate is
# still dropped if it is under MIN_ML_3D or clipped by the scan's first/last
# axial slice -- except FOV_CUT_OK (vessels, hip bones), whose flat cut reads as
# a section plane rather than a floating fragment.
KEEP_3D = [1, 3, 5, 14, 8, 9, 4, 12, 10, 13, 6, 7, 17, 58, 59, 60, 61, 15, 95, 96, 97, *sorted(VERTEBRAE)]
FOV_CUT_OK = {6, 7, 58, 59, 60, 61, 95, 96}
MIN_ML_3D = 2.0


def select_3d(seg, vox_ml):
    """Pick + clean the structures for the 3D view.

    Returns ({label: (bool mask crop, crop origin index)}, {label: reason dropped}).
    Per label, the largest connected component is kept, plus any other component
    that is >= 0.5 mL, >= 5% of the largest and not touching the first/last
    axial slice (drops specks and FOV-clipped fragments, e.g. the ascending
    aorta at the top of a lower-chest-to-pelvis scan)."""
    import numpy as np
    from scipy import ndimage as ndi

    nz = seg.shape[2]
    boxes = ndi.find_objects(seg)
    parts, dropped = {}, {}
    for L in [int(v) for v in np.unique(seg) if v]:
        if L not in KEEP_3D:
            dropped[L] = "not in the 3D set"
            continue
        box = boxes[L - 1]
        lo = [max(0, b.start - 1) for b in box]
        hi = [min(n, b.stop + 1) for b, n in zip(box, seg.shape)]
        m = seg[lo[0] : hi[0], lo[1] : hi[1], lo[2] : hi[2]] == L
        if m.sum() * vox_ml < MIN_ML_3D:
            dropped[L] = f"< {MIN_ML_3D:g} mL"
            continue
        lab, n = ndi.label(m)
        sizes = np.bincount(lab.ravel())[1:]
        objs = ndi.find_objects(lab)
        big = int(np.argmax(sizes))

        def at_edge(o):
            return o[2].start + lo[2] == 0 or o[2].stop + lo[2] == nz

        if at_edge(objs[big]) and L not in FOV_CUT_OK:
            dropped[L] = "clipped by the scan's first/last axial slice"
            continue
        ids = [big + 1] + [
            i + 1
            for i in range(n)
            if i != big and sizes[i] * vox_ml >= 0.5 and sizes[i] >= 0.05 * sizes[big] and not at_edge(objs[i])
        ]
        parts[L] = (np.isin(lab, ids), lo)
    return parts, dropped


def smooth_surface(mask, spacing, origin_mm, iso=0.8, sigma_mm=(0.9, 0.9, 1.4), cap=True, taubin=20):
    """Smooth surface of a binary mask for display.

    Signed distance map (mm) -> trilinear resample to ~`iso` mm -> anisotropic
    Gaussian (irons out the terracing from thick slices / the model's
    nearest-neighbour inverse resampling) -> flying-edges iso-surface at 0 ->
    Taubin smoothing (non-shrinking). cap=False leaves the surface open at the
    first/last axial slice (used for the body silhouette)."""
    import numpy as np
    import pyvista as pv
    from scipy import ndimage as ndi

    sp = np.asarray(spacing, float)
    pw = np.array([3, 3, 3 if cap else 0])
    m = np.pad(mask, [(p, p) for p in pw])
    d = (ndi.distance_transform_edt(~m, sampling=sp) - ndi.distance_transform_edt(m, sampling=sp)).astype(np.float32)
    n_out = np.maximum(2, np.round((np.array(m.shape) - 1) * sp / iso).astype(int) + 1)
    d = ndi.zoom(d, (n_out - 1) / (np.array(m.shape) - 1), order=1, mode="nearest", grid_mode=False)
    nsp = (np.array(m.shape) - 1) * sp / (np.array(d.shape) - 1)  # corner-aligned resample
    d = ndi.gaussian_filter(d, np.asarray(sigma_mm) / nsp, mode="nearest")
    grid = pv.ImageData(
        dimensions=d.shape, spacing=tuple(float(x) for x in nsp),
        origin=tuple(float(x) for x in np.asarray(origin_mm, float) - pw * sp),
    )
    grid.point_data["d"] = d.ravel(order="F")
    surf = grid.contour([0.0], scalars="d", method="flying_edges")
    if surf.n_points == 0:
        return surf
    if taubin:
        surf = surf.smooth_taubin(n_iter=taubin, pass_band=0.05)
    # Shading normals from the gradient of the smoothed distance field (not from
    # the triangles): no grid-aligned ripple/terracing in the highlights.
    # Triangle winding is made consistent (outward for closed surfaces) first,
    # then the gradient normals are signed to agree with it (VTK flips normals
    # of back faces, and SSAO needs them on the viewer's side).
    surf = surf.compute_normals(split_vertices=False, consistent_normals=True, auto_orient_normals=cap)
    g = np.gradient(d, *nsp)
    grid.point_data["g"] = np.stack([c.ravel(order="F") for c in g], 1)
    n = np.asarray(surf.sample(grid).point_data["g"], dtype=np.float64)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    if (n * np.asarray(surf.point_data["Normals"])).sum(1).mean() < 0:
        n = -n
    surf.point_data["Normals"] = n
    surf.point_data.active_normals_name = "Normals"
    return surf


def skin_surface(ct, spacing, hu=-300.0, step_mm=2.0):
    """Body silhouette: HU > -300, largest component (table dropped), per-slice
    hole filling, on a ~2 mm in-plane grid, heavily smoothed; open top/bottom."""
    import numpy as np
    from scipy import ndimage as ndi

    sp = np.asarray(spacing, float)
    f = np.minimum(1.0, sp / step_mm)
    small = ndi.zoom(ct, f, order=1, grid_mode=False)
    nsp = (np.array(ct.shape) - 1) * sp / (np.array(small.shape) - 1)
    body = body_mask_3d(small, hu)
    return smooth_surface(body, nsp, (0, 0, 0), iso=1.5, sigma_mm=(3.0, 3.0, 3.0), cap=False, taubin=30)


def frame_camera(pl, pts, fill=0.85, max_w=0.94, iters=6):
    """Centre `pts` in the view and dolly so they span `fill` of the height
    (or `max_w` of the width, whichever binds). Perspective-correct via the
    camera's own projection matrix."""
    import numpy as np

    cam = pl.camera
    w, h = pl.window_size
    aspect = w / h
    for _ in range(iters):
        pl.renderer.ResetCameraClippingRange()
        vm = cam.GetCompositeProjectionTransformMatrix(aspect, -1, 1)
        M = np.array([[vm.GetElement(i, j) for j in range(4)] for i in range(4)])
        q = np.c_[pts, np.ones(len(pts))] @ M.T
        ndc = q[:, :2] / q[:, 3:4]
        (x0, y0), (x1, y1) = ndc.min(0), ndc.max(0)
        s = max((y1 - y0) / 2 / fill, (x1 - x0) / 2 / max_w)
        fp, pos = np.array(cam.focal_point), np.array(cam.position)
        dist = float(np.linalg.norm(pos - fp))
        dop = (fp - pos) / dist
        right = np.cross(dop, np.array(cam.up))
        right /= np.linalg.norm(right)
        up = np.cross(right, dop)
        half_h = dist * np.tan(np.radians(cam.view_angle) / 2)
        fp = fp + right * (x0 + x1) / 2 * half_h * aspect + up * (y0 + y1) / 2 * half_h
        cam.focal_point = tuple(fp)
        cam.position = tuple(fp - dop * dist * s)
        cam.up = tuple(up)
    pl.renderer.ResetCameraClippingRange()


def render_3d(
    seg, ct, spacing, out_png: Path, size=(1200, 1600), azimuth=-22.0, elevation=5.0, fill=0.85,
    skin_opacity=0.10, ss=2, ssao=True, ssao_radius=15.0, ssao_bias=2.5,
    sigma_organ=(1.6, 1.6, 2.2), sigma_bone=(1.3, 1.3, 2.0),
):
    """Anterior-oblique surface render. azimuth < 0 swings the camera toward the
    patient's left (LAO-like: spleen/left kidney side), > 0 toward the right.
    Organs: matte Phong, gradient normals, SSAO, soft key/fill/rim lights. Body
    silhouette: translucent (mean ~skin_opacity) with a Fresnel-like edge and a
    fade toward the scan's first/last slice so the FOV cut does not read as a lid."""
    import numpy as np
    import pyvista as pv
    from PIL import Image

    pv.OFF_SCREEN = True
    sp = np.asarray(spacing, float)
    parts, dropped = select_3d(seg, float(np.prod(sp)) / 1000)
    pl = pv.Plotter(off_screen=True, window_size=[size[0] * ss, size[1] * ss], lighting="none")
    pl.set_background("#%02X%02X%02X" % BG)
    pts = []
    for L, (m, lo) in parts.items():
        bone = L in VERTEBRAE or L in (95, 96, 97)
        surf = smooth_surface(
            m, sp, np.asarray(lo) * sp,
            iso=0.7 if bone else 0.8,
            sigma_mm=sigma_bone if bone else sigma_organ,
        )
        if surf.n_points == 0:
            continue
        actor = pl.add_mesh(
            surf, color=PALETTE_3D.get(L, BONE_3D), smooth_shading=False,
            ambient=0.10, diffuse=0.88, specular=0.18, specular_power=18,
        )
        actor.prop.interpolation = "phong"  # uses the gradient normals from smooth_surface
        pts.append(surf.points[:: max(1, surf.n_points // 4000)])
    pts = np.concatenate(pts)
    # canonical RAS index frame: +x patient right, +y anterior, +z head.
    a, e = np.radians(azimuth), np.radians(elevation)
    view = np.array([np.sin(a) * np.cos(e), np.cos(a) * np.cos(e), np.sin(e)])
    c = (pts.min(0) + pts.max(0)) / 2
    cam = pl.camera
    cam.focal_point = tuple(c)
    cam.position = tuple(c + view * 1500)
    cam.up = (0.0, 0.0, 1.0)
    cam.view_angle = 22.0
    frame_camera(pl, pts, fill=fill)
    if skin_opacity > 0:
        skin = skin_surface(ct, sp)
        p = np.asarray(skin.points)
        n = np.asarray(skin.point_data["Normals"])
        v = np.asarray(cam.position)[None] - p
        v /= np.linalg.norm(v, axis=1, keepdims=True)
        rim = (1 - np.abs((n * v).sum(1))) ** 3  # 0 face-on .. 1 at the silhouette
        z = p[:, 2]
        t = np.clip(np.minimum((z - z.min()) / 110.0, (z.max() - z) / 40.0), 0, 1)  # longer fade at the groin
        alpha = (0.35 * skin_opacity + 3.0 * skin_opacity * rim) * (t * t * (3 - 2 * t))
        rgba = np.empty((len(p), 4), np.uint8)
        rgba[:, :3] = _hex(SKIN_3D)
        rgba[:, 3] = np.clip(alpha * 255, 0, 255)
        actor = pl.add_mesh(
            skin, scalars=rgba, rgba=True, smooth_shading=False, show_scalar_bar=False,
            ambient=0.35, diffuse=0.55, specular=0.0,
        )
        actor.prop.interpolation = "phong"
    # soft key (upper left), fill (right), rim (behind) + a weak headlight (camera coordinates)
    for pos, inten in (((-0.7, 0.9, 1.0), 0.85), ((1.0, -0.2, 0.6), 0.30), ((0.3, 0.8, -1.0), 0.35), ((0, 0, 1), 0.15)):
        pl.add_light(pv.Light(position=pos, focal_point=(0, 0, 0), intensity=inten, light_type="camera light"))
    pl.enable_depth_peeling(number_of_peels=16, occlusion_ratio=0.0)
    if ssao:
        # bias well above the depth-buffer quantisation, otherwise SSAO paints
        # concentric banding ("contour lines") on smooth surfaces
        pl.enable_ssao(radius=ssao_radius, bias=ssao_bias, kernel_size=128, blur=True)
    img = pl.screenshot(return_img=True)
    pl.close()
    Image.fromarray(img[..., :3]).resize(size, Image.LANCZOS).save(out_png, optimize=True)
    return sorted(parts), dropped


# --------------------------------------------------------------------------- #
# Cover pair (coronal CT + identical-pixels overlay twin)
# --------------------------------------------------------------------------- #
def pick_cover_slice(seg, spacing):
    """Coronal index through liver, spleen, both kidneys and the spine: maximise
    the sum of each structure's (capped) coronal cross-section."""
    import numpy as np

    sx, _, sz = spacing
    a = sx * sz / 100.0  # cm^2 per pixel
    targets = ((1, 60.0), (3, 20.0), (5, 25.0), (14, 25.0), (tuple(sorted(VERTEBRAE)), 60.0))
    sc = []
    for j in range(seg.shape[1]):
        sl = seg[:, j, :]
        sc.append(sum(min(1.0, np.isin(sl, ids).sum() * a / t) for ids, t in targets))
    sc = np.convolve(np.asarray(sc), np.ones(5) / 5, mode="same")
    return int(np.argmax(sc))


def render_cover(ct, seg, body, spacing, j, palette, out_ct: Path, out_seg: Path, size=(1240, 1560), margin=0.03):
    """Two pixel-aligned portrait images of coronal slice j: plain CT (W400/L40,
    black outside the body) and the same pixels with the label overlay."""
    from PIL import Image

    sx, sy, sz = spacing
    c2, s2, b2 = coronal(ct, j), coronal(seg, j), coronal(body, j)
    px = (sz, sx)
    box = crop_box(b2, px, margin_mm=0.0)
    h_mm, w_mm = crop_mm(box, px)
    W, H = size
    s = min(W * (1 - 2 * margin) / w_mm, H * (1 - 2 * margin) / h_mm)
    wh = (round(w_mm * s), round(h_mm * s))
    off = ((W - wh[0]) // 2, (H - wh[1]) // 2)
    kw = dict(ss=3, bg=(0, 0, 0), smooth_mm=1.2)
    base = render_slice(c2, s2, b2, px, box, wh, palette, overlay=False, **kw)
    over = render_slice(c2, s2, b2, px, box, wh, palette, alpha=0.45, contour_px=2.0, **kw)
    for im, path in ((base, out_ct), (over, out_seg)):
        canvas = Image.new("RGB", size, (0, 0, 0))
        canvas.paste(im, off)
        canvas.save(path, optimize=True)
    return {"coronal_j": j, "px_per_mm": round(s, 4), "anatomy_px": list(wh), "offset_px": list(off)}


# --------------------------------------------------------------------------- #
# Validation
# --------------------------------------------------------------------------- #
# (label ids, name, typical adult range in mL or None when it is filling/FOV dependent)
ORGAN_VOLUMES = [
    ([1], "liver", (1000, 2000)),
    ([3], "spleen", (100, 300)),
    ([5], "right kidney", (100, 250)),
    ([14], "left kidney", (100, 250)),
    ([4], "pancreas", (50, 100)),
    ([12], "stomach", None),
    ([10], "gallbladder", (15, 60)),
    ([6], "aorta", None),
    ([7], "inferior vena cava", None),
    ([15], "urinary bladder", None),
]


def dice_hd95(a, b, spacing):
    """Dice, HD95 (max of the two directed 95th percentiles, as MONAI) and ASSD
    in mm between boolean masks on the same grid."""
    import numpy as np
    from scipy import ndimage as ndi

    a, b = a.astype(bool), b.astype(bool)
    dice = 2.0 * np.logical_and(a, b).sum() / max(1, a.sum() + b.sum())
    u = ndi.find_objects((a | b).astype(np.uint8))[0]
    sl = tuple(slice(max(0, s.start - 3), s.stop + 3) for s in u)
    a, b = a[sl], b[sl]
    st = ndi.generate_binary_structure(3, 1)
    sa = a & ~ndi.binary_erosion(a, st, border_value=0)
    sb = b & ~ndi.binary_erosion(b, st, border_value=0)
    dab = ndi.distance_transform_edt(~sb, sampling=spacing)[sa]
    dba = ndi.distance_transform_edt(~sa, sampling=spacing)[sb]
    hd95 = max(np.percentile(dab, 95), np.percentile(dba, 95))
    assd = (dab.sum() + dba.sum()) / (dab.size + dba.size)
    return float(dice), float(hd95), float(assd)


def validate_spleen(cache: Path, case: str) -> dict:
    """NV-Segment-CT spleen (label 3) vs the MSD reference mask for one case."""
    import nibabel as nib
    import numpy as np

    root = cache / "Task09_Spleen"
    pred_img = nib.load(str(cache / "seg" / f"{case}_nvsegct.nii.gz"))
    gt_img = nib.load(str(root / "labelsTr" / f"{case}.nii.gz"))
    resampled = False
    if gt_img.shape != pred_img.shape or not np.allclose(gt_img.affine, pred_img.affine, atol=1e-3):
        from nibabel.processing import resample_from_to

        gt_img = resample_from_to(gt_img, pred_img, order=0)
        resampled = True
    pred = np.asarray(pred_img.dataobj) == 3
    gt = np.asarray(gt_img.dataobj) > 0
    zooms = tuple(float(z) for z in pred_img.header.get_zooms()[:3])
    vml = float(np.prod(zooms)) / 1000
    dice, hd95, assd = dice_hd95(pred, gt, zooms)
    return {
        "case": case, "dice": round(dice, 4), "hd95_mm": round(hd95, 2), "assd_mm": round(assd, 2),
        "pred_ml": round(float(pred.sum() * vml), 1), "ref_ml": round(float(gt.sum() * vml), 1),
        "spacing_mm": [round(z, 3) for z in zooms], "shape": list(pred_img.shape), "ref_resampled": resampled,
    }


def organ_report(seg, affine, spacing, names) -> dict:
    """Volumes, vessel calibres and left/right sanity checks (canonical RAS arrays)."""
    import numpy as np
    from scipy import ndimage as ndi

    vml = float(np.prod(spacing)) / 1000
    counts = np.bincount(seg.ravel(), minlength=133)
    vols = []
    for ids, name, rng in ORGAN_VOLUMES:
        v = float(sum(counts[i] for i in ids) * vml)
        vols.append({
            "ids": ids, "name": name, "ml": round(v, 1),
            "typical_adult_ml": list(rng) if rng else None,
            "within_typical": (rng[0] <= v <= rng[1]) if rng else None,
        })

    # vessel calibre (equivalent circular diameter on axial slices) at the L1 and L3 levels
    def eq_diam(L, k):
        m = seg[:, :, k] == L
        if L == 6:  # largest 2D component (ignore the ascending aorta near the heart)
            lab, n = ndi.label(m)
            m = lab == (np.argmax(np.bincount(lab.ravel())[1:]) + 1) if n else m
        return round(float(2 * np.sqrt(m.sum() * spacing[0] * spacing[1] / np.pi)), 1)

    levels = {}
    for vid, vname in ((37, "L1"), (35, "L3")):
        if counts[vid]:
            k = int(round(ndi.center_of_mass(seg == vid)[2]))
            levels[vname] = {"axial_k": k, "aorta_mm": eq_diam(6, k), "ivc_mm": eq_diam(7, k)}

    # left/right: world (RAS+, +x = patient right) centroids vs the spine midline
    def cx(ids):
        idx = np.argwhere(np.isin(seg, ids)).mean(0)
        return float((affine @ np.r_[idx, 1.0])[0])

    present = [int(L) for L in np.nonzero(counts)[0] if L and counts[L] * vml >= 1.0]
    mid = cx(sorted(VERTEBRAE & set(present)))
    lr = []
    for L in present:
        nm = names.get(L, "")
        side = "right" if nm.startswith("right ") else "left" if nm.startswith("left ") else None
        if side:
            x = cx([L])
            lr.append({"id": L, "name": nm, "x_minus_midline_mm": round(x - mid, 1), "ok": (x > mid) == (side == "right")})
    pairs = [
        (1, 3, "liver lies to the patient's right of the spleen"),
        (5, 14, "label 5 'right kidney' lies right of label 14 'left kidney'"),
        (5, 3, "right kidney is on the liver side (right of the spleen)"),
        (7, 6, "IVC lies right of the aorta"),
    ]
    anat = [{"check": t, "ok": cx([r]) > cx([l])} for r, l, t in pairs if counts[r] and counts[l]]
    return {
        "volumes": vols, "vessel_calibre": levels,
        "left_right_labels": {"n_ok": sum(e["ok"] for e in lr), "n": len(lr), "failures": [e for e in lr if not e["ok"]]},
        "anatomy_side_checks": anat,
    }


def label_dict_check(model_dir: Path) -> dict:
    """metadata.json channel_def (what the legend uses) vs the model card's class list."""
    import re

    meta = json.loads((model_dir / "metadata.json").read_text())
    cd = {int(k): v for k, v in meta["network_data_format"]["outputs"]["pred"]["channel_def"].items()}
    card = {int(k): v for k, v in re.findall(r'^"(\d+)":\s*"([^"]+)"', (model_dir / "README.md").read_text(), re.M)}
    diff = {k: (cd.get(k), card.get(k)) for k in set(cd) | set(card) if cd.get(k) != card.get(k)}
    return {
        "source": "metadata.json network_data_format.outputs.pred.channel_def",
        "n_ids": len(cd), "n_ids_model_card": len(card), "mismatches_vs_model_card": diff,
        "key_ids": {k: cd[k] for k in (1, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 17, 58, 59, 60, 61)},
    }


# --------------------------------------------------------------------------- #
def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cache-dir", type=Path, default=DEFAULT_CACHE, help="downloads + intermediate results")
    ap.add_argument("--out-dir", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--case", default="spleen_53", help="MSD Task09 case id (imagesTr or imagesTs)")
    ap.add_argument("--revision", default=HF_REVISION, help="HF model revision ('main' for latest)")
    ap.add_argument("--gpu", default=os.environ.get("CUDA_VISIBLE_DEVICES", "0"), help="CUDA_VISIBLE_DEVICES")
    ap.add_argument("--runs", type=int, default=2, help="timed pipeline calls (first includes CUDA warm-up)")
    ap.add_argument("--force-infer", action="store_true")
    ap.add_argument("--no-3d", action="store_true")
    ap.add_argument("--no-cover", action="store_true", help="skip cover-ct-coronal(-seg).png")
    ap.add_argument("--cover-coronal", type=int, help="cover coronal index (canonical RAS j); default: preset or auto")
    ap.add_argument("--azimuth", type=float, default=-22.0, help="3D camera: degrees from anterior, <0 toward patient left")
    ap.add_argument("--elevation", type=float, default=5.0, help="3D camera: degrees above horizontal")
    ap.add_argument("--skin-opacity", type=float, default=0.10, help="3D body silhouette opacity (0 = off)")
    ap.add_argument("--validate", action="store_true", help="write nv-segment-ct-validation.json (runs inference if needed)")
    ap.add_argument(
        "--validate-cases", default=",".join(VALIDATE_CASES),
        help="labelled MSD cases for --validate besides --case (comma list, or 'all')",
    )
    ap.add_argument("--axial", type=int, help="axial slice index (canonical RAS k); default: preset or auto")
    ap.add_argument("--coronal", type=int, help="coronal slice index (canonical RAS j); default: preset or auto")
    ap.add_argument("--sagittal", type=int, help="sagittal slice index (canonical RAS i); default: preset or auto")
    args = ap.parse_args()
    os.environ["CUDA_VISIBLE_DEVICES"] = str(args.gpu)

    import nibabel as nib
    import numpy as np
    from PIL import Image

    cache: Path = args.cache_dir
    cache.mkdir(parents=True, exist_ok=True)
    out_dir: Path = args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"[1/4] model  : {HF_REPO}")
    model_dir, sha = fetch_model(cache, args.revision)
    print(f"[2/4] data   : MSD Task09_Spleen / {args.case}")
    image = fetch_data(cache, args.case)
    seg_path = cache / "seg" / f"{args.case}_nvsegct.nii.gz"
    run_json = cache / "seg" / f"{args.case}_run.json"

    if args.force_infer or not seg_path.exists():
        print("[3/4] infer  : segment everything (117 classes), CUDA_VISIBLE_DEVICES=" + os.environ["CUDA_VISIBLE_DEVICES"])
        info = run_inference(model_dir, image, seg_path, args.runs)
        info.update({"hf_repo": HF_REPO, "hf_revision": sha, "image": str(image.relative_to(cache)), "msd_url": MSD_URL})
        run_json.write_text(json.dumps(info, indent=2))
    else:
        print("[3/4] infer  : cached ->", seg_path)
    info = json.loads(run_json.read_text())
    print(json.dumps({k: v for k, v in info.items() if k != "labels_present"}, indent=2))

    # ---- load in canonical RAS -------------------------------------------------
    img = nib.as_closest_canonical(nib.load(str(image)))
    sg = nib.as_closest_canonical(nib.load(str(seg_path)))
    ct = np.asarray(img.dataobj, dtype=np.float32)
    seg = np.asarray(sg.dataobj).astype(np.uint16)
    sx, sy, sz = (float(z) for z in img.header.get_zooms()[:3])
    body = body_mask_3d(ct)
    meta = json.loads((model_dir / "metadata.json").read_text())
    names = {int(k): v for k, v in meta["network_data_format"]["outputs"]["pred"]["channel_def"].items()}
    palette = build_palette()

    auto = dict(zip(("axial", "coronal", "sagittal"), pick_slices(seg, (sx, sy, sz))))
    preset = PRESETS.get(args.case, {})
    k, j, i = (
        getattr(args, v) if getattr(args, v) is not None else preset.get(v, auto[v])
        for v in ("axial", "coronal", "sagittal")
    )
    print(f"       auto-picked slices {auto}; preset {preset or 'none'}")
    print(f"[4/4] render : axial k={k}  coronal j={j}  sagittal i={i}  spacing=({sx:.2f},{sy:.2f},{sz:.2f}) mm")

    views = {  # name: (ct2d, seg2d, body2d, (row_mm, col_mm))
        "axial": (axial(ct, k), axial(seg, k), axial(body, k), (sy, sx)),
        "coronal": (coronal(ct, j), coronal(seg, j), coronal(body, j), (sz, sx)),
        "sagittal": (sagittal(ct, i), sagittal(seg, i), sagittal(body, i), (sz, sy)),
    }
    boxes = {n: crop_box(v[2], v[3]) for n, v in views.items()}
    mm = {n: crop_mm(boxes[n], views[n][3]) for n in views}  # (h_mm, w_mm)

    # (a) 1920x1080 composite: three panels, equal height, centred
    CW, CH, gutter, margin = 1920, 1080, 36, 36
    ratios = [mm[n][1] / mm[n][0] for n in views]
    h = int(min(CH - 2 * margin, (CW - 2 * margin - gutter * 2) / sum(ratios)))
    widths = [round(r * h) for r in ratios]
    canvas = Image.new("RGB", (CW, CH), BG)
    x = (CW - (sum(widths) + 2 * gutter)) // 2
    y = (CH - h) // 2
    for (n, (c2, s2, b2, px)), w in zip(views.items(), widths):
        canvas.paste(render_slice(c2, s2, b2, px, boxes[n], (w, h), palette), (x, y))
        x += w + gutter
    p_path = out_dir / "nv-segment-ct-panels.png"
    canvas.save(p_path, optimize=True)

    # (b) single axial, long side 1200 px, tight crop
    ah, aw = mm["axial"]
    s = 1200 / max(ah, aw)
    c2, s2, b2, px = views["axial"]
    a_img = render_slice(c2, s2, b2, px, boxes["axial"], (round(aw * s), round(ah * s)), palette, contour_px=1.8)
    a_path = out_dir / "nv-segment-ct-axial.png"
    a_img.save(a_path, optimize=True)
    outputs = [p_path, a_path]

    def visible(sl, px_area):  # labels with a non-trivial footprint in a view
        labs, cnt = np.unique(sl, return_counts=True)
        return {int(L) for L, c in zip(labs, cnt) if L and c * px_area >= 20.0}

    shown = {n: visible(v[1], v[3][0] * v[3][1]) for n, v in views.items()}

    # (c) 3D surface render
    dropped3d: dict = {}
    if not args.no_3d:
        d_path = out_dir / "nv-segment-ct-3d.png"
        keep, dropped3d = render_3d(
            seg, ct, (sx, sy, sz), d_path, azimuth=args.azimuth, elevation=args.elevation, skin_opacity=args.skin_opacity
        )
        shown["3d"] = set(keep)
        outputs.append(d_path)
        print("       3D shows", keep)
        print("       3D drops (candidates):", {L: r for L, r in dropped3d.items() if r != "not in the 3D set"})

    # (d) cover pair: the same coronal slice, plain CT and with labels, pixel-aligned
    cover = None
    if not args.no_cover:
        jc = args.cover_coronal if args.cover_coronal is not None else preset.get("cover", pick_cover_slice(seg, (sx, sy, sz)))
        cover = render_cover(
            ct, seg, body, (sx, sy, sz), jc, palette, out_dir / "cover-ct-coronal.png", out_dir / "cover-ct-coronal-seg.png"
        )
        shown["cover"] = visible(coronal(seg, jc), sz * sx)
        outputs += [out_dir / "cover-ct-coronal.png", out_dir / "cover-ct-coronal-seg.png"]

    # (d) legend
    all_shown = sorted(set().union(*shown.values()))
    legend = {
        "model": f"NV-Segment-CT (huggingface.co/{HF_REPO} @ {sha or 'unknown'}), automatic 'segment everything' mode "
        f"({len(EVERYTHING)} classes prompted)",
        "data": f"Medical Segmentation Decathlon Task09_Spleen, {info['image']} (CC-BY-SA 4.0), {MSD_URL}",
        "display": (
            "W400/L40 soft-tissue window; labels 55% fill + 1.6 px contour; radiological orientation "
            "(patient right on image left; anterior up in axial; head up in coronal/sagittal; anterior on the "
            "left in sagittal); isotropic display resampling"
        ),
        "slices_ras": {"axial_k": k, "coronal_j": j, "sagittal_i": i},
        "pipeline_call_s": info["pipeline_call_s"],
        "gpu": info["gpu"],
        "labels": [
            {
                "id": L,
                "name": names.get(L, str(L)),
                "color": "#%02X%02X%02X" % palette.get(L, (154, 165, 177)),
                **({"color_3d": PALETTE_3D[L]} if L in shown.get("3d", ()) else {}),
                "views": [v for v, sset in shown.items() if L in sset],
            }
            for L in all_shown
        ],
    }
    # compact, slide-friendly grouping of what is visible
    def grp(name, ids):
        ids = [L for L in ids if L in all_shown]
        cols = sorted({"#%02X%02X%02X" % palette[L] for L in ids})
        return {"name": name, "colors": cols, "ids": ids} if ids else None

    groups = [
        grp("liver", [1]), grp("spleen", [3]), grp("kidneys", [5, 14]), grp("pancreas", [4]),
        grp("stomach", [12]), grp("gallbladder", [10]), grp("duodenum", [13]), grp("small bowel", [19]),
        grp("colon", [62]), grp("aorta & iliac arteries", [6, 58, 59]), grp("inferior vena cava & iliac veins", [7, 60, 61]),
        grp("portal & splenic vein", [17]), grp("adrenal glands", [8, 9]), grp("bladder", [15]), grp("prostate", [118]),
        grp("heart", [115]), grp("lung lobes", list(range(28, 33))), grp("vertebrae (per level)", sorted(VERTEBRAE)),
        grp("spinal cord", [121]), grp("ribs", sorted(RIBS)), grp("pelvis, sacrum & femurs", [93, 94, 95, 96, 97]),
        grp("muscles (gluteal, erector spinae, iliopsoas)", sorted(MUSCLE)),
    ]
    legend["groups"] = [g for g in groups if g]
    if not args.no_3d:
        legend["3d_note"] = (
            "3D view (anterior-oblique, camera %+.0f deg about the head-foot axis, toward the patient's %s) shows only "
            "abdominal/pelvic organs, vessels and bones that lie inside the scan: structures clipped by the first/last "
            "axial slice (lungs, heart, ribs, costal cartilage, sternum, upper vertebrae, femurs) and classes < %g mL are "
            "left out (aorta and hip bones are kept with a flat cut at the scan edge; detached fragments < 5%% of a "
            "structure are dropped); muscles and bowel are hidden because they cover the organs. Surfaces: signed "
            "distance map, ~1.5-2 mm Gaussian, flying edges + Taubin; muted atlas colours (color_3d), matte Phong "
            "+ SSAO; translucent body silhouette (HU > -300)."
            % (args.azimuth, "left" if args.azimuth < 0 else "right", MIN_ML_3D)
        )
        legend["3d_dropped"] = {
            names.get(L, str(L)): r for L, r in sorted(dropped3d.items()) if r != "not in the 3D set"
        }
    if cover:
        legend["cover"] = {
            **cover,
            "files": ["cover-ct-coronal.png", "cover-ct-coronal-seg.png"],
            "display": "same coronal slice and framing; W400/L40, black outside the body (table masked), radiological "
            "orientation (patient right on image left, head up), isotropic display resampling; -seg adds 45% fill + "
            "2 px contours in the 2D palette",
        }
    legend["2d_note"] = (
        "2D overlays show every predicted class; label boundaries get display-only anti-aliasing "
        "(~0.9 mm Gaussian on each label indicator before upsampling)"
    )
    l_path = out_dir / "nv-segment-ct-legend.json"
    l_path.write_text(json.dumps(legend, indent=2) + "\n")
    outputs.append(l_path)

    # (e) validation against the MSD reference spleen masks + sanity checks
    if args.validate:
        lab_dir = cache / "Task09_Spleen" / "labelsTr"
        if args.validate_cases.strip() == "all":
            extra = sorted((p.name[: -len(".nii.gz")] for p in lab_dir.glob("spleen_*.nii.gz")), key=lambda c: int(c.split("_")[1]))
        else:
            extra = [c.strip() for c in args.validate_cases.split(",") if c.strip()]
        cases = [c for c in dict.fromkeys([args.case, *extra]) if (lab_dir / f"{c}.nii.gz").exists()]
        rows = []
        for c in cases:
            sp_ = cache / "seg" / f"{c}_nvsegct.nii.gz"
            if not sp_.exists():
                print(f"  validate: inference for {c}")
                img_c = fetch_data(cache, c)
                inf = run_inference(model_dir, img_c, sp_, 1)
                inf.update({"hf_repo": HF_REPO, "hf_revision": sha, "image": str(img_c.relative_to(cache)), "msd_url": MSD_URL})
                (cache / "seg" / f"{c}_run.json").write_text(json.dumps(inf, indent=2))
            rows.append(validate_spleen(cache, c))
            print(f"  validate: {c:10s} Dice {rows[-1]['dice']:.3f}  HD95 {rows[-1]['hd95_mm']:.1f} mm")
        dices = [r["dice"] for r in rows]
        val = {
            "caveat": (
                "The Medical Segmentation Decathlon is listed in NV-Segment-CT's data_license.txt (training data), so "
                "these are training-distribution numbers for an illustration, not held-out accuracy."
            ),
            "data_license_txt": (model_dir / "data_license.txt").read_text().strip(),
            "model": f"huggingface.co/{HF_REPO} @ {sha}",
            "metric_notes": "spleen = NV-Segment-CT label 3 vs MSD labelsTr (label 1) on the native CT grid; HD95 = max "
            "of the two directed 95th-percentile surface distances (MONAI convention); ASSD = average symmetric "
            "surface distance",
            "spleen": rows,
            "spleen_summary": {
                "n": len(dices),
                "dice_mean": round(float(np.mean(dices)), 4) if dices else None,
                "dice_median": round(float(np.median(dices)), 4) if dices else None,
                "dice_min": min(dices) if dices else None,
            },
            "case": args.case,
            "organs": organ_report(seg, sg.affine, (sx, sy, sz), names),
            "label_dictionary": label_dict_check(model_dir),
            "orientation": {
                "nifti_axcodes": "".join(nib.aff2axcodes(nib.load(str(image)).affine)),
                "display": "radiological: patient right on image left (axial/coronal), head up (coronal/sagittal)",
            },
        }
        v_path = out_dir / "nv-segment-ct-validation.json"
        v_path.write_text(json.dumps(val, indent=2) + "\n")
        outputs.append(v_path)
    for pth in outputs:
        if pth.suffix == ".png":
            with Image.open(pth) as im:
                print(f"  wrote {pth}  {im.width}x{im.height}")
        else:
            print(f"  wrote {pth}")


if __name__ == "__main__":
    main()
