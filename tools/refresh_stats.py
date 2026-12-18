"""Refresh the live numbers the deck shows (stars, downloads, versions, …).

Writes assets/stats.json, which the deck imports. Run it
before presenting, then commit the JSON so the numbers are dated and reviewable.

    uv run tools/refresh_stats.py
    GITHUB_TOKEN=ghp_... uv run tools/refresh_stats.py   # avoids the 60 req/h limit

Every value records where it came from; anything that fails keeps its previous
value (and its previous date) instead of breaking the deck.
"""

from __future__ import annotations

import json
import os
import re
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

import time

import httpx

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "stats.json"

REPOS = ["MONAI", "MONAILabel", "monai-deploy-app-sdk", "tutorials", "model-zoo", "VISTA"]
PACKAGES = {"core": "monai", "label": "monailabel", "deploy": "monai-deploy-app-sdk"}
SITE_RAW = "https://raw.githubusercontent.com/Project-MONAI/project-monai.github.io/master"
MONAI_PAPER = "arXiv:2211.02701"


def get(client: httpx.Client, url: str, **kw) -> httpx.Response:
    """GET with polite retries: pypistats and Semantic Scholar rate-limit hard."""
    for attempt in range(5):
        resp = client.get(url, **kw)
        if resp.status_code != 429:
            return resp.raise_for_status()
        wait = int(resp.headers.get("retry-after", 0) or 0) or 5 * 2**attempt
        print(f"      429 from {url.split('/')[2]}, retrying in {wait}s", file=sys.stderr)
        time.sleep(min(wait, 60))
    return resp.raise_for_status()


def today() -> str:
    return date.today().isoformat()  # local date: what the presenter sees


def last_page(resp: httpx.Response) -> int:
    """With per_page=1, the rel="last" page number equals the item count."""
    m = re.search(r'[?&]page=(\d+)>; rel="last"', resp.headers.get("link", ""))
    return int(m.group(1)) if m else len(resp.json())


def github(client: httpx.Client) -> dict:
    headers = {"Accept": "application/vnd.github+json"}
    if token := os.environ.get("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"
    out = {}
    for repo in REPOS:
        base = f"https://api.github.com/repos/Project-MONAI/{repo}"
        meta = get(client, base, headers=headers).json()
        contributors = get(client, f"{base}/contributors?per_page=1&anon=false", headers=headers)
        commits = get(client, f"{base}/commits?per_page=1&sha={meta['default_branch']}", headers=headers)
        out[repo] = {
            "stars": meta["stargazers_count"],
            "forks": meta["forks_count"],
            "contributors": last_page(contributors),
            "commits": last_page(commits),
            "pushed_at": meta["pushed_at"][:10],
            "archived": meta["archived"],
        }
    return out


def pypi(client: httpx.Client) -> dict:
    out = {}
    for key, pkg in PACKAGES.items():
        data = get(client, f"https://pypi.org/pypi/{pkg}/json").json()
        version = data["info"]["version"]
        files = data["releases"].get(version) or [{}]
        releases = []
        for ver, files_ in data["releases"].items():
            if not files_ or re.search(r"[a-z]", ver.split("+")[0].replace(".", "")):
                continue  # skip empty + pre/dev releases
            releases.append({"version": ver, "date": min(f["upload_time"] for f in files_)[:10]})
        releases.sort(key=lambda r: r["date"])
        out[key] = {
            "package": pkg,
            "version": version,
            "released": files[0].get("upload_time", "")[:10],
            "requires_python": data["info"].get("requires_python"),
            # x.y.0 releases only: the timeline slide uses these.
            "minor_releases": [r for r in releases if r["version"].count(".") == 2 and r["version"].endswith(".0")],
        }
    return out


def downloads(client: httpx.Client) -> dict:
    recent = get(client, "https://pypistats.org/api/packages/monai/recent").json()["data"]
    overall = get(client, "https://pypistats.org/api/packages/monai/overall?mirrors=false").json()
    monthly: dict[str, int] = defaultdict(int)
    for row in overall["data"]:
        if row["category"] == "without_mirrors":
            monthly[row["date"][:7]] += row["downloads"]
    # pypistats keeps ~180 days; drop the first (partial) month.
    months = sorted(monthly)[1:]
    badge = get(client, "https://static.pepy.tech/badge/monai").text
    total = re.findall(r">([\d.]+[kKMB]?)<", badge)
    return {
        "last_month": recent["last_month"],
        "last_week": recent["last_week"],
        "monthly": [{"month": m, "downloads": monthly[m]} for m in months],
        "cumulative_label": total[-1] if total else None,
    }


def citations(client: httpx.Client) -> dict:
    r = get(client, f"https://api.semanticscholar.org/graph/v1/paper/{MONAI_PAPER}?fields=citationCount,title")
    return {"paper": MONAI_PAPER, "count": r.json()["citationCount"]}


def models(client: httpx.Client) -> dict:
    zoo = get(client, f"{SITE_RAW}/public/model_data.json").json()
    hf = get(client, "https://huggingface.co/api/models?author=MONAI&limit=1000").json()
    return {"model_zoo": len(zoo), "huggingface_monai_org": len(hf)}


def site_claims(client: httpx.Client) -> dict:
    """The headline numbers on project-monai.github.io (self-reported)."""
    html = get(client, f"{SITE_RAW}/src/pages/index.astro").text
    claims = {}
    for value, label in re.findall(r">([\d.]+[KM]?)<span[^>]*>\+</span></div>\s*<div[^>]*>([^<]+)</div>", html):
        claims[label.strip()] = f"{value}+"
    return claims


SOURCES = {
    "github": "api.github.com/repos/Project-MONAI/*",
    "pypi": "pypi.org/pypi/<pkg>/json",
    "downloads": "pypistats.org (without mirrors) + static.pepy.tech badge",
    "citations": f"api.semanticscholar.org ({MONAI_PAPER})",
    "models": "project-monai.github.io model_data.json + huggingface.co/api/models?author=MONAI",
    "site_claims": "project-monai.github.io homepage (self-reported)",
}


def main() -> int:
    previous = json.loads(OUT.read_text()) if OUT.exists() else {}
    stats: dict = {"generated": today(), "sources": SOURCES, "retrieved": dict(previous.get("retrieved", {}))}
    failures = []
    with httpx.Client(follow_redirects=True, timeout=60, headers={"User-Agent": "monai-slidedeck-tools"}) as client:
        for key, fn in [
            ("github", github),
            ("pypi", pypi),
            ("downloads", downloads),
            ("citations", citations),
            ("models", models),
            ("site_claims", site_claims),
        ]:
            try:
                stats[key] = fn(client)
                stats["retrieved"][key] = today()
                print(f"ok    {key}")
            except Exception as exc:  # keep the last good value
                failures.append(key)
                stats[key] = previous.get(key)
                print(f"FAIL  {key}: {exc}  (keeping {stats['retrieved'].get(key, 'nothing')})", file=sys.stderr)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(stats, indent=2) + "\n")
    print(f"wrote {OUT.relative_to(ROOT)}")
    return 1 if failures and not previous else 0


if __name__ == "__main__":
    sys.exit(main())
