# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = [
#     # upstream NV-Generate-CTMR requirements.txt (torch pinned to a Blackwell-capable CUDA 13 build)
#     "torch==2.14.0",
#     "monai==1.6.1",
#     "numpy>=2.0,<3",
#     "scipy>=1.10",
#     "scikit-image>=0.20",
#     "nibabel>=5.0",
#     "matplotlib>=3.7",
#     "einops>=0.7",
#     "huggingface_hub>=0.30",
#     "tqdm>=4.65",
#     "fire>=0.5",
#     "tensorboard>=2.14",
#     "PyYAML>=6.0",
#     # rendering
#     "pillow>=11.0",
# ]
#
# [[tool.uv.index]]
# name = "pytorch-cu130"
# url = "https://download.pytorch.org/whl/cu130"
# explicit = true
#
# [tool.uv.sources]
# torch = { index = "pytorch-cu130" }
# ///
"""Generate a synthetic 3D CT + paired anatomy mask with NVIDIA NV-Generate-CT and render slide figures.

Pipeline: the documented "CT paired image/mask generation" path of NV-Generate-CTMR (formerly MONAI MAISI),
README section 2.3:

    python -m scripts.inference -t ./configs/config_network_rflow.json -i <config_infer> \
        -e ./configs/environment_rflow-ct.json --random-seed 0 --version rflow-ct

rflow-ct = MAISI-v2 rectified-flow latent diffusion (30 steps) + ControlNet conditioned on a 3D anatomy mask
(mask looked up in the MAISI mask database for the requested body region / organs, then augmented).

What this wrapper adds around the upstream script (nothing in the model path is changed):

* clones NV-Generate-CTMR at a pinned commit into --workdir;
* downloads the weights with upstream's own ``scripts.download_model_data`` but pinned to Hugging Face revision
  HF_REVISION: on 2026-09-28 ``models/mask_generation_diffusion_unet.pt`` was renamed to ``..._v1.pt`` on the Hub,
  so the upstream downloader (which asks for ``revision="main"``) 404s. Checksums are verified;
* stages the mask database lazily: instead of downloading the 11.6 GB ``all_masks_flexible_size_and_spacing_4000.zip``
  it range-reads, from that zip on the Hub, exactly the masks that upstream ``scripts.find_masks`` can select for the
  requested body region / organs (a few hundred MB). Upstream's built-in download step is therefore skipped;
* keeps a copy of the full (unfiltered) conditioning mask: upstream saves the paired label filtered to
  ``anatomy_list``; the complete mask the ControlNet saw is written next to it as ``*_label_full.nii.gz`` and
  checked to reproduce upstream's filtered label exactly;
* decodes the latent with small VAE tiles (documented ``autoencoder_sliding_window_infer_*`` knobs; see --ae-window)
  and records runtime + GPU memory, then renders the slide figures (display only: the detached CT table is
  blanked and --edge-trim-mm at the volume faces is not shown).

Outputs (assets/gen/):
    nv-generate-ct-panels.png   1920x1080  axial | coronal | sagittal of the synthetic CT (W400/L40)
    nv-generate-ct-pair.png     1920x1080  same coronal slice: plain CT | CT + paired mask overlay
    nv-generate-ct-legend.json  overlay colours -> structures shown, plus generation settings/provenance

Usage:
    uv run tools/render_nv_generate.py --gpu 1 --workdir /path/with/~5GB/free
    uv run tools/render_nv_generate.py --render-only --workdir ...      # re-render the latest run

Licences: NV-Generate-CTMR code is Apache-2.0; the NV-Generate-CT weights are under the NVIDIA Open Model License.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from contextlib import chdir
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DEFAULT = ROOT / "assets" / "gen"
WORKDIR_DEFAULT = Path.home() / ".cache" / "monai-slidedeck" / "nv-generate-ct"

UPSTREAM_REPO = "https://github.com/NVIDIA-Medtech/NV-Generate-CTMR.git"
UPSTREAM_COMMIT = "da438fec6484cdb6f421f8c7051d954ebefff730"  # main, 2026-08-19
HF_REPO = "nvidia/NV-Generate-CT"
HF_REVISION = "48a68e95c77a095870e3374f5b2cca1dd211f317"  # last revision before the 2026-09-28 file rename
VERSION = "rflow-ct"
NETWORK = "rflow"
MASK_DB = "all_masks_flexible_size_and_spacing_4000"
MASK_DB_JSON = "datasets/candidate_masks_flexible_size_and_spacing_4000.json"
ANATOMY_SIZE_JSON = "datasets/all_anatomy_size_conditions.json"

# sha256 of the LFS objects at HF_REVISION (from the Hub tree API)
MODEL_SHA256 = {
    "models/autoencoder_v1.pt": "1f8a7a056d0ebc00486edc43c26768bf1c12eaa6df9dd172e34598003be95eb3",
    "models/diff_unet_3d_rflow-ct.pt": "cfc1ec59782f5ac7c0d22dd501654732109a971b93cbaa6607c4106a7f29066f",
    "models/controlnet_3d_rflow-ct.pt": "2f16d7a6b4d6a22d5ba9278e59fd51f9a17a45244f0f256946c34a762cc12914",
    "models/mask_generation_autoencoder.pt": "539175f6ede3cb1e6f01bfd6347cd446d601cf4a508fc632a1e36362b1428a5d",
    "models/mask_generation_diffusion_unet.pt": "b7d668b1356e9b94b8269decadf8f8116dc4ee2d365580d05349b4ddf6739155",
}

# Organs that must be present in the looked-up mask (and that upstream keeps in its filtered label output).
ANATOMY_DEFAULT = [
    "liver", "spleen", "pancreas", "right kidney", "left kidney", "gallbladder", "stomach", "esophagus",
    "duodenum", "small bowel", "colon", "heart", "aorta", "inferior vena cava", "portal vein and splenic vein",
    "left lung upper lobe", "left lung lower lobe", "right lung upper lobe", "right lung middle lobe",
    "right lung lower lobe", "airway", "right adrenal gland", "left adrenal gland", "left iliopsoas",
    "right iliopsoas", "left autochthon", "right autochthon",
]  # fmt: skip

# ── rendering style ─────────────────────────────────────────────────────────────────────────────────────────
BG = (0x0B, 0x11, 0x20)  # deck navy; CT air is mapped onto it so the slices float on the canvas
WINDOW = (400.0, 40.0)  # soft-tissue window: width, level (HU)

# (legend name, colour, fill alpha, predicate on the MAISI structure name) - first match wins
GROUPS: list[tuple[str, str, float, object]] = [
    ("Lungs", "#5DADE2", 0.34, lambda n: "lung" in n and "lobe" in n),
    ("Airway", "#A8E6F0", 0.55, lambda n: n in ("airway", "trachea")),
    ("Heart", "#E5484D", 0.48, lambda n: n in ("heart", "left atrial appendage")),
    ("Arteries", "#FF8A5B", 0.55, lambda n: n == "aorta" or "artery" in n or n == "brachiocephalic trunk"),
    ("Veins", "#5B7CFA", 0.52, lambda n: "vena" in n or "vein" in n or n == "hepatic vessel"),
    ("Liver", "#F2B33D", 0.45, lambda n: n == "liver"),
    ("Gallbladder", "#2EC4B6", 0.55, lambda n: n == "gallbladder"),
    ("Spleen", "#A07CF0", 0.50, lambda n: n == "spleen"),
    ("Stomach", "#F06EAA", 0.48, lambda n: n == "stomach"),
    ("Esophagus", "#F7A8CF", 0.55, lambda n: n == "esophagus"),
    ("Pancreas", "#FFC7A1", 0.52, lambda n: n == "pancreas"),
    ("Kidneys", "#7ED957", 0.48, lambda n: "kidney" in n),
    ("Adrenal glands", "#D8F07A", 0.60, lambda n: "adrenal" in n),
    ("Bowel", "#D8BC8E", 0.40, lambda n: n in ("duodenum", "small bowel", "colon")),
    ("Bladder", "#FFE27A", 0.45, lambda n: n == "bladder"),
    ("Prostate", "#C9A0DC", 0.50, lambda n: n == "prostate"),
    ("Thyroid", "#9BE3C4", 0.50, lambda n: n == "thyroid gland"),
    ("Spinal cord", "#FFF1A8", 0.55, lambda n: n == "spinal cord"),
    ("Brain", "#E8C7DE", 0.40, lambda n: n == "brain"),
    ("Bones", "#EDE3CC", 0.28, lambda n: any(k in n for k in (
        "vertebrae", "rib", "sternum", "costal", "hip", "sacrum", "femur", "humerus", "scapula", "clavicula",
        "skull"))),
    ("Muscles", "#8FA6C4", 0.36, lambda n: any(k in n for k in ("autochthon", "iliopsoas", "gluteus"))),
    ("Lesions", "#FF3B6B", 0.60, lambda n: "tumor" in n or "lesion" in n or "cancer" in n or "cyst" in n),
]  # fmt: skip


def log(msg: str) -> None:
    print(f"[render_nv_generate] {msg}", flush=True)


# ════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 1. upstream code + weights + mask database
# ════════════════════════════════════════════════════════════════════════════════════════════════════════════


def ensure_upstream(workdir: Path) -> Path:
    repo = workdir / "NV-Generate-CTMR"
    if not (repo / ".git").exists():
        log(f"cloning {UPSTREAM_REPO} @ {UPSTREAM_COMMIT[:10]} -> {repo}")
        repo.mkdir(parents=True, exist_ok=True)
        git = ["git", "-C", str(repo)]
        subprocess.run([*git, "init", "-q"], check=True)
        subprocess.run([*git, "remote", "add", "origin", UPSTREAM_REPO], check=True)
        subprocess.run([*git, "fetch", "-q", "--depth", "1", "origin", UPSTREAM_COMMIT], check=True)
        subprocess.run([*git, "checkout", "-q", "--detach", "FETCH_HEAD"], check=True)
    head = subprocess.run(["git", "-C", str(repo), "rev-parse", "HEAD"], capture_output=True, text=True, check=True)
    if head.stdout.strip() != UPSTREAM_COMMIT:
        subprocess.run(["git", "-C", str(repo), "fetch", "-q", "--depth", "1", "origin", UPSTREAM_COMMIT], check=True)
        subprocess.run(["git", "-C", str(repo), "checkout", "-q", "--detach", UPSTREAM_COMMIT], check=True)
    return repo


def _import_upstream(repo: Path):
    if str(repo) not in sys.path:
        sys.path.insert(0, str(repo))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(1 << 24):
            h.update(chunk)
    return h.hexdigest()


def fetch_weights(repo: Path, data_dir: Path, prune_hf_cache: bool) -> dict[str, str]:
    """Upstream `python -m scripts.download_model_data --version rflow-ct --model_only`, pinned to HF_REVISION."""
    _import_upstream(repo)
    import scripts.download_model_data as dmd

    original = dmd.fetch_to_hf_path_cmd

    def pinned(items, **kw):
        kw["revision"] = HF_REVISION
        return original(items, **kw)

    dmd.fetch_to_hf_path_cmd = pinned
    with chdir(repo):  # upstream writes models/ relative to the working directory
        dmd.download_model_data(VERSION, str(data_dir), model_only=True)
        # the two small JSON files of the mask database (the 11.6 GB mask zip is staged separately)
        pinned(
            [{"repo_id": HF_REPO, "filename": f, "path": str(data_dir / f)} for f in (MASK_DB_JSON, ANATOMY_SIZE_JSON)],
            root_dir=str(data_dir),
            track_download=False,
        )
    digests = {}
    for rel, want in MODEL_SHA256.items():
        got = sha256(repo / rel)
        if got != want:
            raise SystemExit(f"checksum mismatch for {rel}: {got} != {want}")
        digests[rel] = got
    log("weights verified (sha256)")
    if prune_hf_cache:  # upstream copies the files out of our private HF cache; drop the duplicate blobs
        shutil.rmtree(Path(os.environ["HF_HOME"]) / "hub", ignore_errors=True)
    return digests


def stage_masks(repo: Path, data_dir: Path, body_region, anatomy, spacing, output_size, workers: int = 12) -> int:
    """Extract from the remote mask zip every mask upstream `find_masks` could pick for these settings."""
    _import_upstream(repo)
    import zipfile

    from huggingface_hub import HfFileSystem
    from scripts.find_masks import find_masks

    label_dict = json.loads((repo / "configs" / "label_dict.json").read_text())
    mask_dir = data_dir / "datasets" / MASK_DB
    mask_dir.mkdir(parents=True, exist_ok=True)  # an existing folder stops upstream from unzipping the full DB
    candidates = find_masks(
        body_region, [label_dict[a] for a in anatomy], spacing, output_size, False,
        str(data_dir / MASK_DB_JSON), str(mask_dir),
    )  # fmt: skip
    wanted = {os.path.normpath(p) for c in candidates for p in (c["pseudo_label"], c.get("label")) if p}
    missing = sorted(p for p in wanted if not os.path.exists(p))
    log(f"mask DB: {len(candidates)} candidate masks for {body_region} + {len(anatomy)} organs; {len(missing)} to fetch")
    if not missing:
        return len(candidates)

    remote = f"{HF_REPO}/datasets/{MASK_DB}.zip"
    local = threading.local()

    def zf():
        if not hasattr(local, "zip"):
            local.fh = HfFileSystem().open(remote, "rb", revision=HF_REVISION, block_size=4 << 20)
            local.zip = zipfile.ZipFile(local.fh)
        return local.zip

    def fetch(path: str) -> int:
        member = f"{MASK_DB}/" + os.path.relpath(path, mask_dir)
        dst = Path(path)
        dst.parent.mkdir(parents=True, exist_ok=True)
        tmp = dst.with_suffix(dst.suffix + ".part")
        with zf().open(member) as src, open(tmp, "wb") as out:  # zipfile checks the CRC on read
            shutil.copyfileobj(src, out, 1 << 20)
        os.replace(tmp, dst)
        return dst.stat().st_size

    from concurrent.futures import ThreadPoolExecutor

    t0, total = time.time(), 0
    with ThreadPoolExecutor(workers) as pool:
        for i, n in enumerate(pool.map(fetch, missing), 1):
            total += n
            if i % 50 == 0 or i == len(missing):
                log(f"  {i}/{len(missing)} masks ({total / 1e6:.0f} MB, {time.time() - t0:.0f} s)")
    return len(candidates)


# ════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 2. inference (documented scripts.inference, run as __main__ in a child process)
# ════════════════════════════════════════════════════════════════════════════════════════════════════════════

DRIVER = r"""
import glob, os, runpy, sys
import nibabel as nib, numpy as np
import scripts.download_model_data as dmd

def _staged(version, root_dir, model_only=False):
    print(f"[render_nv_generate] download_model_data({version!r}) skipped: weights + mask DB pre-staged "
          "by the wrapper (pinned HF revision)", flush=True)

dmd.download_model_data = _staged  # scripts.inference imports it from here

import scripts.sample as smp
_full = []
_filter = smp.filter_mask_with_organs

def _keep_full(labels, anatomy_list):  # called once per saved sample, right before upstream saves the label
    _full.append(labels.detach().cpu().clone())
    return _filter(labels, anatomy_list)

smp.filter_mask_with_organs = _keep_full
sys.argv = ["scripts/inference.py", *sys.argv[1:]]
runpy.run_module("scripts.inference", run_name="__main__", alter_sys=True)

out_dir = os.environ["NVGEN_OUTPUT_DIR"]
labels = sorted(glob.glob(os.path.join(out_dir, "sample_*_label.nii.gz")), key=os.path.getmtime)
if labels and _full:
    ref = nib.load(labels[-1])
    full = np.asarray(_full[-1]).squeeze().astype(np.int16)
    assert full.shape == ref.shape[:3], (full.shape, ref.shape)
    path = labels[-1].replace("_label.nii.gz", "_label_full.nii.gz")
    nib.save(nib.Nifti1Image(full, ref.affine), path)
    print(f"[render_nv_generate] full conditioning mask -> {path}", flush=True)
"""


class GpuPoller(threading.Thread):
    """Samples nvidia-smi: memory of the child process and of the whole GPU."""

    def __init__(self, gpu: str, pid: int):
        super().__init__(daemon=True)
        self.gpu, self.pid, self.stop = gpu, pid, threading.Event()
        self.proc_peak_mib = 0
        self.gpu_peak_mib = 0
        self.gpu_name = ""

    def run(self):
        while not self.stop.is_set():
            try:
                apps = subprocess.run(
                    ["nvidia-smi", "--query-compute-apps=pid,used_memory", "--format=csv,noheader,nounits"],
                    capture_output=True, text=True, timeout=10,
                ).stdout  # fmt: skip
                for line in apps.splitlines():
                    pid, mem = (x.strip() for x in line.split(","))
                    if pid == str(self.pid) and mem.isdigit():
                        self.proc_peak_mib = max(self.proc_peak_mib, int(mem))
                gpu = subprocess.run(
                    ["nvidia-smi", "-i", self.gpu, "--query-gpu=name,memory.used", "--format=csv,noheader,nounits"],
                    capture_output=True, text=True, timeout=10,
                ).stdout.strip()  # fmt: skip
                if gpu:
                    name, mem = (x.strip() for x in gpu.rsplit(",", 1))
                    self.gpu_name = name
                    self.gpu_peak_mib = max(self.gpu_peak_mib, int(mem))
            except Exception:
                pass
            self.stop.wait(0.5)


def run_inference(repo: Path, data_dir: Path, run_dir: Path, args) -> dict:
    cfg_dir, out_dir = run_dir / "configs", run_dir / "output"
    cfg_dir.mkdir(parents=True, exist_ok=True)
    out_dir.mkdir(parents=True, exist_ok=True)

    # inference config: start from the 80 GB preset, put our intent + autoencoder tiling on top
    preset = "config_infer_80g_512x512x768.json" if args.output_size[2] > 512 else "config_infer_80g_512x512x512.json"
    infer = json.loads((repo / "configs" / preset).read_text())
    infer.update(
        num_output_samples=1,
        body_region=list(args.body_region),
        anatomy_list=list(args.anatomy),
        controllable_anatomy_size=[],
        num_inference_steps=args.steps,
        mask_generation_num_inference_steps=1000,
        output_size=list(args.output_size),
        spacing=list(args.spacing),
        modality=1,
        cfg_guidance_scale=0.0,
    )
    infer["autoencoder_sliding_window_infer_size"] = list(args.ae_window)  # documented knobs (docs/performance.md)
    infer["autoencoder_sliding_window_infer_overlap"] = args.ae_overlap
    infer["autoencoder_tp_num_splits"] = args.ae_splits
    env = json.loads((repo / "configs" / f"environment_{VERSION}.json").read_text())
    env["output_dir"] = str(out_dir)
    (cfg_dir / "config_infer.json").write_text(json.dumps(infer, indent=4))
    (cfg_dir / f"environment_{VERSION}.json").write_text(json.dumps(env, indent=4))

    cmd = [
        sys.executable, "-c", DRIVER,
        "-t", f"./configs/config_network_{NETWORK}.json",
        "-i", str(cfg_dir / "config_infer.json"),
        "-e", str(cfg_dir / f"environment_{VERSION}.json"),
        "--random-seed", str(args.seed),
        "--version", VERSION,
    ]  # fmt: skip
    child_env = dict(
        os.environ,
        CUDA_DEVICE_ORDER="PCI_BUS_ID",
        CUDA_VISIBLE_DEVICES=args.gpu,
        MONAI_DATA_DIRECTORY=str(data_dir),
        NVGEN_OUTPUT_DIR=str(out_dir),
        PYTHONUNBUFFERED="1",
    )
    log(f"running scripts.inference on GPU {args.gpu} (seed {args.seed}, {args.output_size} @ {args.spacing} mm)")
    log_path = run_dir / "inference.log"
    t0 = time.time()
    with open(log_path, "w") as logf:
        proc = subprocess.Popen(cmd, cwd=repo, env=child_env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        poller = GpuPoller(args.gpu, proc.pid)
        poller.start()
        for line in proc.stdout:
            logf.write(line)
            logf.flush()
            if "it/s]" not in line and "s/it]" not in line:  # drop tqdm redraws from the console
                sys.stdout.write(line)
                sys.stdout.flush()
        rc = proc.wait()
        poller.stop.set()
    wall = time.time() - t0
    if rc != 0:
        raise SystemExit(f"scripts.inference failed (exit {rc}); see {log_path}")

    text = log_path.read_text()

    def grab(pattern, cast=float):
        m = re.findall(pattern, text)
        return cast(m[-1]) if m else None

    images = sorted(out_dir.glob("sample_*_image.nii.gz"), key=os.path.getmtime)
    if not images:
        raise SystemExit(f"no image written to {out_dir}")
    image = images[-1]
    mask_src = re.search(r"'pseudo_label': '([^']+)'", text)
    meta = {
        "created": datetime.now().isoformat(timespec="seconds"),
        "upstream": {"repo": UPSTREAM_REPO, "commit": UPSTREAM_COMMIT, "license": "Apache-2.0"},
        "weights": {
            "hf_repo": HF_REPO,
            "hf_revision": HF_REVISION,
            "license": "NVIDIA Open Model License",
            "license_url": "https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/",
        },
        "command": "python -m scripts.inference -t ./configs/config_network_rflow.json -i config_infer.json "
        f"-e environment_{VERSION}.json --random-seed {args.seed} --version {VERSION}",
        "settings": {
            "version": VERSION,
            "seed": args.seed,
            "num_inference_steps": args.steps,
            "output_size": list(args.output_size),
            "spacing_mm": list(args.spacing),
            "body_region": list(args.body_region),
            "anatomy_list": list(args.anatomy),
            "controllable_anatomy_size": [],
            "mask_source": "MAISI mask database lookup + augmentation (README 2.3 default, Path B)",
            "mask_db_entry": os.path.relpath(mask_src.group(1), data_dir / "datasets") if mask_src else None,
            "mask_resampled_to_target_grid": "Resample mask file to get desired output size" in text,
            "autoencoder_sliding_window_infer_size": infer["autoencoder_sliding_window_infer_size"],
            "autoencoder_sliding_window_infer_overlap": infer["autoencoder_sliding_window_infer_overlap"],
            "autoencoder_tp_num_splits": infer.get("autoencoder_tp_num_splits"),
        },
        "runtime_s": {
            "diffusion_controlnet_30_steps": grab(r"DM/ControlNet Latent features generation time: ([\d.]+)"),
            "vae_decode": grab(r"Image VAE decoding time: ([\d.]+)"),
            "mask_preparation": grab(r"Mask preparation time: ([\d.]+)"),
            "scripts_inference_wall_incl_model_load": round(wall, 1),
        },
        "gpu": {
            "name": poller.gpu_name,
            "torch_peak_allocated_gb": grab(r"Peak GPU memory usage: ([\d.]+) GB"),
            "process_peak_nvidia_smi_gib": round(poller.proc_peak_mib / 1024, 2),
        },
        "quality_check_passed": "did not pass quality check" not in text,
        "files": {
            "image": str(image),
            "label": str(image).replace("_image.nii.gz", "_label.nii.gz"),
            "label_full": str(image).replace("_image.nii.gz", "_label_full.nii.gz"),
            "log": str(log_path),
        },
    }
    try:
        import monai
        import torch

        meta["software"] = {"torch": torch.__version__, "cuda": torch.version.cuda, "monai": monai.__version__}
    except Exception:
        pass
    (run_dir / "run.json").write_text(json.dumps(meta, indent=2))
    log(f"done in {wall:.0f} s -> {image.name}")
    return meta


# ════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 3. rendering
# ════════════════════════════════════════════════════════════════════════════════════════════════════════════


def hex_rgb(h: str):
    import numpy as np

    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], dtype=np.float32) / 255.0


def load_volumes(meta: dict, repo: Path):
    """Image + labels in display order: axis0 = patient right->left, axis1 = anterior->posterior,
    axis2 = superior->inferior (i.e. RAS+ flipped on every axis)."""
    import nibabel as nib
    import numpy as np

    def canon(path):
        img = nib.as_closest_canonical(nib.load(path))
        return img, [float(z) for z in img.header.get_zooms()[:3]]

    img, spacing = canon(meta["files"]["image"])
    ct = np.ascontiguousarray(np.asarray(img.dataobj, dtype=np.float32)[::-1, ::-1, ::-1])
    ct[~body_mask(ct)] = -1000.0  # display only: drop the synthetic patient table / detached specks
    lab_img, _ = canon(meta["files"]["label"])
    lab = np.asarray(lab_img.dataobj).astype(np.int16)[::-1, ::-1, ::-1]

    label_dict = json.loads((repo / "configs" / "label_dict.json").read_text())
    id2name = {v: k for k, v in label_dict.items()}
    anatomy = meta["settings"]["anatomy_list"]
    # upstream's filtered label uses 1..N in anatomy_list order
    filtered_names = {i + 1: n for i, n in enumerate(anatomy)}

    full_path = meta["files"].get("label_full")
    if full_path and os.path.exists(full_path):
        full = np.asarray(canon(full_path)[0].dataobj).astype(np.int16)[::-1, ::-1, ::-1]
        # consistency: filtering the full mask the upstream way must give the saved paired label exactly
        remapped = np.zeros_like(full)
        for i, name in enumerate(anatomy):
            remapped[full == label_dict[name]] = i + 1
        if not np.array_equal(remapped, lab):
            raise SystemExit("full conditioning mask does not reproduce upstream's paired label")
        log("full conditioning mask reproduces upstream's paired label exactly")
        return ct, full, id2name, spacing
    return ct, lab, filtered_names, spacing


def group_lut(names: dict[int, str]):
    lut = {}
    for lid, name in names.items():
        for gi, (_, _, _, pred) in enumerate(GROUPS):
            if pred(name):
                lut[lid] = gi
                break
    return lut


def body_mask(ct):
    """Largest connected component of the body (HU > -500), slightly closed."""
    import numpy as np
    from scipy import ndimage

    small = ct[::2, ::2, ::2] > -500
    lab, n = ndimage.label(small)
    if n > 1:
        sizes = ndimage.sum_labels(np.ones_like(lab), lab, range(1, n + 1))
        small = lab == 1 + int(np.argmax(sizes))
    small = ndimage.binary_dilation(small, iterations=2)
    body = np.repeat(np.repeat(np.repeat(small, 2, 0), 2, 1), 2, 2)[: ct.shape[0], : ct.shape[1], : ct.shape[2]]
    return body


def body_bbox(ct, spacing, trim_mm: float, margin_mm=6.0):
    """Body bounding box (+margin), kept `trim_mm` away from the volume faces (tiled-VAE blending band)."""
    import numpy as np

    body = ct > -500
    box = []
    for ax in range(3):
        other = tuple(a for a in range(3) if a != ax)
        idx = np.nonzero(body.any(axis=other))[0]
        m, t = int(round(margin_mm / spacing[ax])), int(round(trim_mm / spacing[ax]))
        box.append((max(t, int(idx[0]) - m), min(ct.shape[ax] - t, int(idx[-1]) + 1 + m)))
    return box


def view(vol, plane: str, index: int, box):
    """2D slice (rows top->bottom, cols left->right) in radiological convention, cropped to box."""
    (x0, x1), (y0, y1), (z0, z1) = box
    if plane == "axial":  # rows anterior->posterior, cols patient right->left
        return vol[x0:x1, y0:y1, index].T
    if plane == "coronal":  # rows superior->inferior, cols patient right->left
        return vol[x0:x1, index, z0:z1].T
    if plane == "sagittal":  # rows superior->inferior, cols anterior->posterior
        return vol[index, y0:y1, z0:z1].T
    raise ValueError(plane)


def view_mm(plane: str, spacing):
    sx, sy, sz = spacing
    return {"axial": (sy, sx), "coronal": (sz, sx), "sagittal": (sz, sy)}[plane]  # (row mm, col mm)


def resize(a, shape, order):
    import numpy as np
    from scipy import ndimage

    z = (shape[0] / a.shape[0], shape[1] / a.shape[1])
    out = ndimage.zoom(a, z, order=order, mode="nearest", grid_mode=True)
    if out.shape != tuple(shape):  # guard against rounding
        out = np.pad(out, [(0, max(0, s - o)) for s, o in zip(shape, out.shape)], mode="edge")[: shape[0], : shape[1]]
    return out


def window_rgb(ct2d, shape):
    import numpy as np

    w, l = WINDOW
    g = np.clip((ct2d - (l - w / 2)) / w, 0.0, 1.0)
    g = np.clip(resize(g.astype(np.float32), shape, order=3), 0.0, 1.0)[..., None]
    bg = np.array(BG, np.float32) / 255.0
    return bg * (1.0 - g) + g  # black point -> navy, white point -> white


def smooth_labels(lab2d, shape, sigma=0.65):
    """Upsample a label slice to display resolution with smooth (not staircase) boundaries."""
    import numpy as np
    from scipy import ndimage

    best = resize(ndimage.gaussian_filter((lab2d == 0).astype(np.float32), sigma), shape, order=1)
    out = np.zeros(shape, np.int16)
    for lid in np.unique(lab2d):
        if lid == 0:
            continue
        soft = resize(ndimage.gaussian_filter((lab2d == lid).astype(np.float32), sigma), shape, order=1)
        sel = soft > best
        out[sel], best[sel] = lid, soft[sel]
    return out


def inner_contour(groups2d, radius: int):
    import numpy as np

    h, w = groups2d.shape
    pad = np.pad(groups2d, radius, mode="edge")
    edge = np.zeros((h, w), bool)
    for dy in range(-radius, radius + 1):
        for dx in range(-radius, radius + 1):
            if dy * dy + dx * dx > radius * radius + 0.5 or (dy == 0 and dx == 0):
                continue
            edge |= pad[radius + dy : radius + dy + h, radius + dx : radius + dx + w] != groups2d
    return edge & (groups2d >= 0)


def overlay(rgb, groups2d, contour_px: int):
    import numpy as np

    out = rgb.copy()
    for gi, (_, colour, alpha, _) in enumerate(GROUPS):
        m = groups2d == gi
        if m.any():
            out[m] = out[m] * (1 - alpha) + hex_rgb(colour) * alpha
    edge = inner_contour(groups2d, contour_px)
    for gi, (_, colour, _, _) in enumerate(GROUPS):
        m = edge & (groups2d == gi)
        if m.any():
            c = hex_rgb(colour)
            out[m] = out[m] * 0.08 + (c * 0.8 + 0.2) * 0.92  # crisp, slightly lightened outline
    return out


def to_groups(lab2d_up, lut):
    import numpy as np

    g = np.full(lab2d_up.shape, -1, np.int16)
    for lid, gi in lut.items():
        g[lab2d_up == lid] = gi
    return g


def pick_slices(lab, names, lut, box, spacing):
    """Axial: upper-abdomen level with the most solid organs; coronal: plane cutting the most key organs;
    sagittal: through the spinal canal / midline."""
    import numpy as np

    by_name = {n: i for i, n in names.items()}

    def ids(*keys):
        return [lid for lid, n in names.items() if any(k == n or k in n for k in keys)]

    (x0, x1), (y0, y1), (z0, z1) = box
    sub = lab[x0:x1, y0:y1, z0:z1]

    def score(axis, organ_sets):
        sc = np.zeros(sub.shape[axis])
        for organ_ids in organ_sets:
            area = np.isin(sub, organ_ids).sum(axis=tuple(a for a in range(3) if a != axis)).astype(float)
            if area.max() > 0:
                sc += np.minimum(area / area.max(), 0.6)
        return np.convolve(sc, np.ones(5) / 5, mode="same")

    axial_sets = [ids("liver"), ids("spleen"), ids("kidney"), ids("pancreas"), ids("stomach"), ids("aorta")]
    coronal_sets = [ids("lung"), ids("heart"), ids("liver"), ids("spleen"), ids("kidney"), ids("stomach"),
                    ids("aorta"), ids("inferior vena cava")]  # fmt: skip
    z = z0 + int(np.argmax(score(2, axial_sets)))
    y = y0 + int(np.argmax(score(1, coronal_sets)))
    spine = ids("spinal cord") or ids("vertebrae") or ids("aorta")
    if spine and "spinal cord" in by_name:
        xs = np.nonzero(np.isin(lab, [by_name["spinal cord"]]))[0]
    else:
        xs = np.nonzero(np.isin(lab, spine))[0] if spine else np.array([(x0 + x1) // 2])
    x = int(np.median(xs)) if len(xs) else (x0 + x1) // 2
    return {"axial": z, "coronal": y, "sagittal": x}


def render(meta: dict, repo: Path, out: Path, overrides: dict, edge_trim_mm: float) -> None:
    import numpy as np
    from PIL import Image

    out.mkdir(parents=True, exist_ok=True)
    ct, lab, names, spacing = load_volumes(meta, repo)
    lut = group_lut(names)
    box = body_bbox(ct, spacing, edge_trim_mm)
    sl = pick_slices(lab, names, lut, box, spacing)
    sl.update({k: v for k, v in overrides.items() if v is not None})
    log(f"display grid {ct.shape} @ {spacing} mm, body box {box}, slices {sl}")

    # per-view tight crop: in-plane extent of this slice's body; coronal + sagittal share the z range
    boxes = {}
    for plane, axis in (("axial", 2), ("coronal", 1), ("sagittal", 0)):
        b = [list(r) for r in box]
        body2d = view(ct, plane, sl[plane], box) > -500
        rows, cols = np.nonzero(body2d.any(1))[0], np.nonzero(body2d.any(0))[0]
        (row_ax, col_ax) = {"axial": (1, 0), "coronal": (2, 0), "sagittal": (2, 1)}[plane]
        for ax_, idx in ((row_ax, rows), (col_ax, cols)):
            if ax_ == 2:
                continue  # keep the shared z range
            m = int(round(6.0 / spacing[ax_]))
            lo = box[ax_][0]
            b[ax_] = [max(box[ax_][0], lo + int(idx[0]) - m), min(box[ax_][1], lo + int(idx[-1]) + 1 + m)]
        boxes[plane] = [tuple(r) for r in b]

    def extent_mm(plane):
        a = view(ct, plane, sl[plane], boxes[plane])
        rm, cm = view_mm(plane, spacing)
        return a.shape[0] * rm, a.shape[1] * cm

    def canvas():
        return np.broadcast_to(np.array(BG, np.float32) / 255.0, (1080, 1920, 3)).copy()

    def paste(cv, tile, top, left):
        cv[top : top + tile.shape[0], left : left + tile.shape[1]] = tile

    def save(cv, name):
        path = out / name
        Image.fromarray((np.clip(cv, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, optimize=True)
        log(f"wrote {path.relative_to(ROOT) if path.is_relative_to(ROOT) else path} {cv.shape[1]}x{cv.shape[0]}")

    # ── (a) three orthogonal planes, equal physical scale ───────────────────────────────────────────────
    order = ["axial", "coronal", "sagittal"]
    ext = {p: extent_mm(p) for p in order}
    margin, gap = 48, 40
    scale = min(
        (1920 - 2 * margin - 2 * gap) / sum(ext[p][1] for p in order),
        (1080 - 2 * margin) / max(ext[p][0] for p in order),
    )
    sizes = {p: (round(ext[p][0] * scale), round(ext[p][1] * scale)) for p in order}
    total_w = sum(s[1] for s in sizes.values()) + 2 * gap
    tall = max(sizes["coronal"][0], sizes["sagittal"][0])
    top_tall = (1080 - tall) // 2
    cv, left = canvas(), (1920 - total_w) // 2
    for p in order:
        h, w = sizes[p]
        tile = window_rgb(view(ct, p, sl[p], boxes[p]), (h, w))
        top = (1080 - h) // 2 if p == "axial" else top_tall
        paste(cv, tile, top, left)
        left += w + gap
    save(cv, "nv-generate-ct-panels.png")

    # ── (b) coronal pair: plain CT | CT + paired mask ───────────────────────────────────────────────────
    plane = "coronal"
    h_mm, w_mm = ext[plane]
    margin, gap = 40, 56
    scale2 = min((1920 - 2 * margin - gap) / (2 * w_mm), (1080 - 2 * margin) / h_mm)
    h, w = round(h_mm * scale2), round(w_mm * scale2)
    base = window_rgb(view(ct, plane, sl[plane], boxes[plane]), (h, w))
    lab_up = smooth_labels(view(lab, plane, sl[plane], boxes[plane]), (h, w))
    groups2d = to_groups(lab_up, lut)
    over = overlay(base, groups2d, contour_px=max(2, round(scale2 * 0.8)))
    cv = canvas()
    left = (1920 - (2 * w + gap)) // 2
    top = (1080 - h) // 2
    paste(cv, base, top, left)
    paste(cv, over, top, left + w + gap)
    save(cv, "nv-generate-ct-pair.png")

    # ── (c) legend: what is visible in the overlay ──────────────────────────────────────────────────────
    px = np.bincount(groups2d[groups2d >= 0].ravel(), minlength=len(GROUPS))
    shown_ids = set(np.unique(lab_up).tolist()) - {0}
    entries = []
    for gi, (name, colour, alpha, _) in enumerate(GROUPS):
        if px[gi] < 150:  # ignore specks
            continue
        structures = sorted(names[i] for i in shown_ids if lut.get(i) == gi)
        entries.append({"name": name, "color": colour, "fill_alpha": alpha, "structures": structures})
    legend = {
        "figure": "nv-generate-ct-pair.png",
        "view": f"coronal slice {sl['coronal']} (left: synthetic CT; right: + paired anatomy mask)",
        "window": {"width": WINDOW[0], "level": WINDOW[1]},
        "background": "#%02X%02X%02X" % BG,
        "entries": entries,
        "panels_figure": {
            "figure": "nv-generate-ct-panels.png",
            "order": order,
            "slice_index": sl,
            "grid_mm": spacing,
        },
        "display": {
            "orientation": "radiological: patient right on image left; axial anterior up; sagittal anterior left",
            "notes": f"display only: detached CT table blanked; {edge_trim_mm:g} mm at the volume faces not shown",
        },
        "generation": {k: meta[k] for k in ("upstream", "weights", "command", "settings", "runtime_s", "gpu")},
    }
    rt = meta["runtime_s"]
    if rt.get("diffusion_controlnet_30_steps") and rt.get("vae_decode"):
        secs = rt["diffusion_controlnet_30_steps"] + rt["vae_decode"]
        gpu = "RTX PRO 6000" if "RTX PRO 6000" in meta["gpu"].get("name", "") else meta["gpu"].get("name", "one GPU")
        legend["caption"] = (
            f"Synthetic CT + paired anatomy mask generated with NV-Generate-CT "
            f"({VERSION}, {meta['settings']['num_inference_steps']} steps, {secs:.0f} s on one {gpu})"
        )
    if "software" in meta:
        legend["generation"]["software"] = meta["software"]
    for k in ("image", "label", "label_full"):
        legend["generation"].setdefault("outputs", {})[k] = os.path.basename(meta["files"][k])
    (out / "nv-generate-ct-legend.json").write_text(json.dumps(legend, indent=2) + "\n")
    log(f"wrote legend with {len(entries)} groups")


# ════════════════════════════════════════════════════════════════════════════════════════════════════════════


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--workdir", type=Path, default=WORKDIR_DEFAULT, help="upstream clone, weights, masks, runs")
    ap.add_argument("--out", type=Path, default=OUT_DEFAULT, help="where the PNG/JSON figures go")
    ap.add_argument("--gpu", default=os.environ.get("CUDA_VISIBLE_DEVICES", "0"), help="physical GPU index to use")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--steps", type=int, default=30)
    # README-recommended 512^3 @ 1.0 mm (docs/inference.md); the MAISI mask DB has an exact match for the chest+abdomen
    # organ list, so the conditioning mask is used without resampling.
    ap.add_argument("--output-size", type=int, nargs=3, default=[512, 512, 512])
    ap.add_argument("--spacing", type=float, nargs=3, default=[1.0, 1.0, 1.0])
    ap.add_argument("--body-region", nargs="+", default=["chest", "abdomen"])
    ap.add_argument("--anatomy", nargs="+", default=ANATOMY_DEFAULT)
    # VAE decode tiling (documented knobs, docs/performance.md). The 80 GB preset's 80^3 latent windows leave faint
    # straight seams within ~50 mm of the volume faces: MONAI floors the gaussian blend weights at 1e-3 (fp16 maps), so
    # where every covering tile is near its own edge a newly entering tile gets a large share. Small windows shrink
    # that band to ~10 mm (trimmed for display below) and cut peak memory from ~41 GB to ~17 GB. A single-window
    # 512-voxel decode would instead hit the MAISI autoencoder's very slow CPU-offload path (tensors >= 500 voxels).
    ap.add_argument("--ae-window", type=int, nargs=3, default=[48, 48, 16], help="autoencoder_sliding_window_infer_size")
    ap.add_argument("--ae-overlap", type=float, default=0.4, help="autoencoder_sliding_window_infer_overlap")
    ap.add_argument("--ae-splits", type=int, default=4, help="autoencoder_tp_num_splits")
    ap.add_argument("--edge-trim-mm", type=float, default=14.0, help="display only: skip this much at the volume faces")
    ap.add_argument("--render-only", action="store_true", help="skip generation; render the latest run")
    ap.add_argument("--axial", type=int, help="override axial slice index (display grid)")
    ap.add_argument("--coronal", type=int, help="override coronal slice index (display grid)")
    ap.add_argument("--sagittal", type=int, help="override sagittal slice index (display grid)")
    args = ap.parse_args()

    workdir = args.workdir.expanduser().resolve()
    workdir.mkdir(parents=True, exist_ok=True)
    own_hf_home = "HF_HOME" not in os.environ
    os.environ.setdefault("HF_HOME", str(workdir / "hf-home"))
    data_dir = workdir / "data"  # MONAI_DATA_DIRECTORY
    repo = ensure_upstream(workdir)

    runs = workdir / "runs"
    if args.render_only:
        metas = sorted(runs.glob("*/run.json"), key=os.path.getmtime)
        if not metas:
            raise SystemExit(f"no finished run under {runs}")
        meta = json.loads(metas[-1].read_text())
    else:
        t0 = time.time()
        fetch_weights(repo, data_dir, prune_hf_cache=own_hf_home)
        stage_masks(repo, data_dir, args.body_region, args.anatomy, args.spacing, args.output_size)
        log(f"staging took {time.time() - t0:.0f} s")
        run_dir = runs / datetime.now().strftime("%Y%m%d-%H%M%S")
        meta = run_inference(repo, data_dir, run_dir, args)
    render(meta, repo, args.out, {"axial": args.axial, "coronal": args.coronal, "sagittal": args.sagittal}, args.edge_trim_mm)
    print(json.dumps({k: meta[k] for k in ("settings", "runtime_s", "gpu")}, indent=2))


if __name__ == "__main__":
    main()
