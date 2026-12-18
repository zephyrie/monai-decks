# Make your own version

You can cut, reorder, combine and change any of these decks. Most people only need the first option on this page.

| You want to | Do this | You need |
| --- | --- | --- |
| Present fewer slides | [Download a PPTX and delete slides](#download-a-pptx-and-delete-slides) | PowerPoint, Keynote or Google Slides |
| Combine slides from several decks and keep the MONAI look | [Pick slides by number](#pick-slides-by-number) | A copy of the repository |
| Change the words or layout on slides | [Edit a copy in the browser](#edit-a-copy-in-the-browser) | A copy of the repository |
| Fix a slide in every deck that uses it | [Change the library](#change-the-library) | A copy of the repository and some React |

## Download a PPTX and delete slides

1. Open the deck on this site.
2. Click the download icon at the top right of the viewer and choose **Export as PPTX**. On a phone, it's in the **⋯** menu. The export runs in your browser, so a long deck takes a while.
3. Open the file in PowerPoint, Keynote or Google Slides, delete the slides you don't need, and present from there.

Things to know:

- Text, shapes and images arrive as objects you can edit, and every slide keeps its speaker notes. Animations and slide transitions don't carry over.
- The slides use two free fonts, [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono). Install both before you open the file in PowerPoint or Keynote. Without them, PowerPoint swaps in other fonts and text can spill out of its box. Google Slides offers both under **More fonts**.
- **Export as image PPTX** turns each slide into a picture. It looks exactly like the site and needs no fonts, but you can't edit the text. Use it when you only delete or reorder slides. The speaker notes come with it.
- **Export as PDF** works in Chrome and Edge. **Export as HTML** saves a copy of the deck that opens in a browser without this site.
- To add a few slides to a deck you already have, use PowerPoint's **Reuse Slides**, Google Slides' **File › Import slides**, or drag slides between two open Keynote files.
- A downloaded file keeps the numbers from the day you exported it. The site updates them every Monday.

Whatever you cut, keep the speaker notes, the licence caveat next to any NVIDIA Open Model, and the Sources slide. [Presenting MONAI](presenting-monai.md) has more on what to keep and what not to claim.

## Work from a copy of the repository

The other options need a copy of the repository on your computer. Your deck keeps the MONAI look and the animations, and you export it as a PPTX or PDF from the same download icon.

You need git, [Node.js](https://nodejs.org) 20.19 or later (or 22.12 or later), and [uv](https://docs.astral.sh/uv/):

```bash
git clone https://github.com/zephyrie/monai-decks.git
cd monai-decks
npm ci
npm run dev
```

Then open http://localhost:5173. Every deck is listed there, and the page updates when a file changes.

To skip the installs, open the repository in GitHub Codespaces (**Code › Codespaces › Create codespace**) or as a VS Code dev container. The repository's dev container configuration installs Node.js, uv and the packages. Run `npm run dev` in its terminal and open the forwarded port 5173.

To keep your changes in your own GitHub repository, fork this one first and work in the fork.

## Pick slides by number

`tools/new_deck.py` makes a new deck from slides of the existing ones, using the slide numbers the viewer shows:

```bash
uv run tools/new_deck.py --list                  # every deck and its slide count
uv run tools/new_deck.py --list monai-301        # one deck's slides, numbered
uv run tools/new_deck.py my-talk monai-301:1-12,28-34
```

The last line makes a deck called `my-talk` from slides 1 to 12 and 28 to 34 of the 301 deck. Open it at http://localhost:5173/s/my-talk.

- Mix ranges and single slides: `monai-301:1-5,9,12-14`.
- The slides keep the order you list them in, so `monai-301:28-34,1-12` puts the walkthrough first.
- Take slides from more than one deck: `monai-101:1-8 monai-401-b:5-9`. A deck name with no numbers takes the whole deck.
- Set the title with `--title "MONAI for radiologists"`.
- Every slide keeps its speaker notes.

The command writes a recipe, `library/recipes/my-talk.yaml`, and builds the deck from it. The recipe lists your slides by module and page name, with the slide numbers you picked as comments:

```yaml
modules:
  - opening           # monai-301 slides 1-2
  - why-monai         # monai-301 slides 3-12
  - core-walkthrough  # monai-301 slides 28-34
```

To change the selection later, edit the recipe and rebuild the deck:

```bash
uv run tools/assemble.py library/recipes/my-talk.yaml
```

Your deck stays linked to the library. When someone fixes a slide in a module, `uv run tools/assemble.py` brings the fix into your deck as well.

Before you present, check the fields the command copied from the first deck you took slides from:

- `title`, `audience`, `outcome`, `call_to_action` and `prerequisites`. The first slide's speaker notes open with them, under "Before you present".
- The `cover`, `agenda` and `next` blocks, if you took those slides. The agenda lists the source deck's parts, so update its rows.

## Edit a copy in the browser

To change the words or layout on slides, make a standalone copy:

```bash
uv run tools/new_deck.py my-talk monai-301:1-12,28-34 --standalone
```

Open it at http://localhost:5173/s/my-talk and edit it in the browser:

- Right-click a thumbnail in the slide rail to duplicate or delete that slide. Drag thumbnails to reorder them. Speaker notes move with their slides.
- Double-click text on a slide to edit it. Click an element to move, resize or restyle it in the **Format** panel.
- Open the **Notes** bar under the slide to edit its speaker notes.

Each change is saved to `slides/my-talk/index.tsx`, so you can also edit that file in a text editor. When you're done, export from the download icon.

A standalone copy has no recipe, so it doesn't get library fixes. Use the browser editor only on standalone copies. A deck with a recipe in `library/recipes/` is rebuilt from that recipe, and the rebuild replaces any change made in the browser.

## Change the library

To fix or add a slide for every deck that uses it, edit the module it comes from, `library/modules/<module>/module.tsx` (`--list` shows each slide's module), then run `uv run tools/assemble.py` to rebuild every deck. Slides are React components. The [README](../README.md) explains how modules and recipes fit together, and [AGENTS.md](../AGENTS.md) lists the content rules: sourced facts, code checked against released versions, and plain language. Send the change as a pull request.

Coding agents can do any of the steps on this page, and AGENTS.md is written for them. None of the steps needs one.

## Share your version

Export a PPTX or PDF from the download icon, as you would from this site. Or publish your decks as a website:

```bash
uv run tools/build_site.py --base /my-decks/ --out _site
```

This builds a static site with a landing page like this one, which lists decks made with `new_deck.py` under
**Custom decks**. Any static host can serve the `_site` folder.
