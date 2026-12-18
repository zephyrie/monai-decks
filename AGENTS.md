# Agent guide: MONAI deck family (beta)

This repo is an [open-slide](https://github.com/1weiho/open-slide) workspace that builds a family of MONAI decks
(101 to 401 and topic decks) from one section library, plus `uv`-managed Python tooling in `tools/`. `CLAUDE.md` is
a symlink to this file. Read `README.md` for the human-facing overview.

It started as a copy of the 1.0 workshop deck (`zephyrie/monai-workshop-deck`, tag `v1.0.0`). That repo's `main`
stays frozen; this one is where the deck family is built and tested.

## How decks are made

- `kit/monai-kit.tsx`: brand tokens, fonts and motion CSS, transitions, and shared components (`Frame`, `Header`,
  `A`, `Card`, `CodeBlock`, `Terminal`, `WalkRail`, `Divider`, ...).
- `library/modules/<id>/module.tsx`: one section of slides (its pages, the helpers only it uses, and a
  `// <notes>` block of speaker notes keyed by page). `module.yaml` lists the pages in order, the source, minutes,
  and `verified_against` versions.
- `library/recipes/<deck>.yaml`: a deck = title, created date, level, length, prerequisites, audience, outcome,
  call to action, and an ordered list of modules. The assembler writes those fields as a "Before you present" brief
  at the top of the first slide's notes; the landing page shows them too. Keep them accurate and plain. An entry is a module id (all pages), `id: [PageA, PageB]` (those pages), or `id: N`
  (its first N pages). `level: topic` lists a deck under "Topic talks" on the landing page (talks of about 20
  minutes, such as `monai-saliency`); its tile shows the recipe's `tile:` or the title's initial.
- `uv run tools/assemble.py` writes `slides/<deck>/index.tsx` from each recipe. **Generated decks are never edited
  by hand**: change the kit or a module, then re-run it. CI fails if a generated deck is out of date
  (`uv run tools/assemble.py --check`).
- `library/imports/*.yaml` records how existing decks were split into modules (`tools/import_deck.py`).
- `uv run tools/new_deck.py <id> <deck>:<slides>` makes a deck from slides of other decks by slide number (it writes a
  recipe with `level: custom`; `--list` numbers a deck's slides). With `--standalone` it writes only
  `slides/<id>/index.tsx`, with no recipe: an ordinary open-slide deck that can be edited directly, which the
  assembler never touches. Edit a standalone deck in place; for any deck with a recipe, change the modules.
- `docs/customizing-decks.md` explains these options to people who don't use an agent. Keep it in step when the
  commands or the open-slide editor change.
- `docs/handouts/` holds plain-text copies of slides (Volume F's prompt cards and example AGENTS.md), made from the
  modules' code windows by `uv run tools/handouts.py`. After editing one of those slides, rerun it; the site build
  stops if a handout no longer matches (`--check`). A recipe's `handouts:` field (what the handouts are) adds a
  Handouts link to the deck's landing-page row and its "Before you present" notes. `docs/handouts/README.md` is
  written by hand.

### Rules for modules

- Every top-level name must be unique across the kit and all modules (the assembler refuses duplicates). Prefix a
  module-local helper if its name is generic.
- A helper used by more than one module belongs in the kit's "Shared helpers" section.
- Modules don't import kit components; the kit is pasted above them. Modules import only assets, via `@assets/...`.
- Every page needs a notes entry. When you add, remove, or rename a page, update `module.yaml` and the notes block.
- Helper references are found with Babel's scope analysis (`tools/refs.mjs`), so words in slide text never count.

## open-slide hard rules

- Decks live under `slides/<kebab-case-id>/` and are one `index.tsx` each (generated here). No sibling code or prose
  files in a deck folder.
- All images, fonts, and data live in the root `assets/` folder and are imported via `@assets/...`, so any module
  can be used in any deck. `tsconfig.json` maps `@assets/*` for the typecheck.
- Do **not** touch `package.json` or add npm dependencies: only `react`, `@open-slide/core`, and standard web APIs.
  (`tools/refs.mjs` uses `@babel/parser`/`@babel/traverse`, which already ship with the toolchain.)
- Every page renders into a fixed 1920 × 1080 canvas. Nothing may overflow; split a page rather than shrink type
  below ~20px (captions) / 28px (body).
- Speaker notes reach the deck's `notes` export through the assembler, never through a markdown file.

## Which skill to use

- **Any slide edit**: read the `slide-authoring` skill first (canvas, type scale, `design` tokens, Steps,
  transitions, morph). Apply its guidance to the module file, then re-run the assembler.
- **Inspector comments** (`@slide-comment` markers) land in generated decks; move the change into the module.
- **"This page" / "this element"**: `current-slide` (reads `node_modules/.open-slide/current.json`), then find the
  page's module with `grep -rn "const <Page>: Page" library/modules`.

The skills are managed by `@open-slide/core`; don't edit them in place. The skills say `pnpm`; this repo uses
**npm** (`package-lock.json`), so translate commands.

## Working on the kit and modules

- Reuse the kit instead of restyling per page. Colours come from `C` (MONAI brand palette); fonts are bundled
  Atkinson Hyperlegible + JetBrains Mono.
- Wrap entrance motion in `<A>` (settles automatically when the page isn't active, e.g. thumbnails and PDF export).
  Use `<Steps>/<Step>` only where order matters, and keep `<Step>` a direct child of `<Steps>`.
- Morphs: only the coloured shape inside `MorphElement` travels, so keep text outside it. `WalkRail` morphs the
  active step pill between walkthrough pages; walkthrough pages use `transition = morph`.

## Facts, numbers, and code

- Never hardcode a number that `assets/stats.json` provides (stars, downloads, versions, release dates, model
  counts, citations). Import it from `stats`. Refresh with `uv run tools/refresh_stats.py`.
- Hand-written facts must be sourced. Add new sources to the `sources` module. Prefer primary sources: PyPI,
  GitHub, project-monai.github.io, and Hugging Face model cards.
- Code on slides must match released APIs. The 1.0 snippets were verified against monai 1.6.1, monailabel 0.8.5,
  and monai-deploy-app-sdk 4.0.0 (download wheels with `uv run --with pip pip download --no-deps …` and read the
  source; there's no need to install PyTorch). Keep snippets ≤ ~16 lines and ≤ ~70 characters per line. Record the
  versions in the module's `verified_against`.
- Messaging and style decisions made by the deck owner (keep them unless asked):
  - Say **"NVIDIA Open Models"**, never "NVIDIA Clara". Use **NV-Segment** and **NV-Generate** (not VISTA-3D / MAISI)
    except for API or package names (`VISTA3D` class, `vista3d` bundle, `monai.apps.generation.maisi`) and history.
  - **NV-Reason-CXR** and **NV-Reason-CT** are the reasoning models to feature. VILA-M3 appears only as history.
  - Feature the NV models prominently, always with the licence caveat. Keep Deploy minimal and practical
    (App SDK + MAP, Holoscan ≤ 4.2 pinning).
  - The status board lists live projects only; leave archived or dormant components (Stream, Informatics Gateway,
    Workflow Manager) out.
  - Plain, specific language: no em-dashes, no filler or marketing phrasing, in slides and in speaker notes.
  - Prefer diagrams rebuilt natively in JSX/SVG over cropped screenshots of old slides. Imagery of model output should
    be real output (see `tools/render_nv_*.py` and `tools/render_spleen_pair.py`).
  - A generic community presenter (no named speaker on any cover).
  - Every recipe states an outcome (what people can do afterwards) and a call to action.
  - Run the owner's unslop rules over new text (no "X, not Y" framing, colon reveals, false "from X to Y" ranges,
    personification, "primitives" as a noun, passive voice with a known actor). "Modality" stays when it means an
    imaging modality. Don't write "we ran / we checked" on slides or in notes for work the presenter didn't do;
    name the actor ("the course ran ...") or state the fact.

## Course material

- Course pages are copied (never edited in place) from `course_design/monai-core-course` at the commit recorded in
  `library/imports/course-9083afd.yaml`, by `uv run tools/import_course.py <mapping>`. It reads the course with
  `git show`, so uncommitted work there is never touched. Leave course-only pages (objectives, prompt cards,
  recaps, checkpoints) in the course.
- `kit/course-layer.tsx` is generated: the course kit's components that the workshop kit lacks, plus `Ck`-prefixed
  copies of components both kits define differently. The assembler pastes it after the kit when a recipe uses a
  module whose `module.yaml` lists `layers: [course]`.
- Course modules use a week prefix (`W2_...`) on every top-level name. Helpers several modules of a week share live
  in `course-wNN-support` (listed under `requires:`); the assembler pastes only the helpers a deck uses.
- Re-running the import regenerates the course modules and the layer, then re-applies
  `library/imports/course-9083afd-edits.patch` (hand edits made after the import, such as the unslop language pass).
  Structural changes go in the mapping (pages, `layer_patches`, per-week `patches`). For wording edits, edit the
  module files, then regenerate the patch with `git diff` of the course module folders against a fresh import:
  commit your edits; run `tools/import_course.py` on a copy of the mapping without `edits_patch`;
  `git diff -R -- library/modules > library/imports/course-9083afd-edits.patch`; `git checkout -- library/modules`;
  then run the import with the real mapping and confirm `git status` shows only the patch file changed.
  Hand-written modules (`volume-covers`, `volume-a` to `volume-e`, `agent-volume`) aren't touched by the import.
- The 401 recipes pick about 25 to 35 pages from the course modules. Each volume's own module (`volume-<x>`, or
  `agent-volume` for F) holds its section dividers, combined sources page and new pages; the recipe's `chapters:`
  block sets footer labels to match.

## Website pages

- `tools/site_pages.py` renders the landing page (decks by level, with briefs; custom and standalone decks under
  "Custom decks"), the presenter guide from `docs/presenting-monai.md`, and "Make your own version" from
  `docs/customizing-decks.md`, and the handouts page from `docs/handouts/README.md` with its files. Links between
  the docs and to `../README.md` / `../AGENTS.md` are rewritten for the site. `library/site.yaml` holds the site URL,
  the page paths and the repository URL. The guide's wording is a
  draft for the Outreach, Adoption & Education WG.

## Publishing

- GitHub Pages deploys from `.github/workflows/pages.yml` on every push to `main`, to
  https://zephyrie.com/monai-decks/ (beta: every page carries a robots `noindex` tag). Maintainers push to `main`
  directly; report what changed after each push.
- `uv run tools/build_site.py --base /monai-decks/ --noindex --out _site` reproduces the published build locally.

## Python tooling

- Use `uv` only (`uv run tools/<script>.py`, `uv add <pkg>`), never bare `pip`. Python 3.13 is pinned in `.python-version`.
- `reference/extracted/` and `reference/snapshots/` are generated and git-ignored.
- Visual QA: with `npm run dev` running, `uv run tools/snapshot.py --slide <deck> [--pages N-M]`. It prints layout
  issues and writes `reference/snapshots/contact-sheet.png`. Fix every reported issue, then look at the pages you
  changed.
- Typecheck: `npx -p typescript tsc --noEmit`.
