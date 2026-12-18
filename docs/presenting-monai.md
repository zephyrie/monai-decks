# Presenting MONAI

These decks belong to the MONAI community, and anyone can present them. This page covers how to pick a deck, adapt
it, and represent the project accurately.

## You can present MONAI

You present the community's material as a MONAI user or contributor. You don't need permission, and you aren't
speaking for the project.

Start by saying who you are, what you do, and how you use MONAI. Then the slides speak for the project, and you
speak for your own experience.

## Pick a deck

Each deck states who it's for and what people should be able to do afterwards. The first slide's speaker notes repeat
this, so it's in front of you in presenter view.

{{decks}}

Each 401 volume is a talk of about 40 minutes (Volume F, on coding agents, about 45). Each section starts with a
divider whose speaker notes give the section's timing, so you can also present a single section. Volume F has
[handouts](handouts/README.md): the two prompt cards and the example AGENTS.md as plain text.

## Adapt it

- Cut slides to fit your time. The quickest way is to download the deck as a PPTX (the download icon at the top
  right of the viewer), delete the slides you don't need in PowerPoint, Keynote or Google Slides, and present from
  there. The PPTX keeps the speaker notes but loses the animations. [Make your own version](customizing-decks.md)
  covers the fonts to install, and how to combine slides from several decks in the MONAI style.
- Keep the speaker notes when you cut. They hold the sources and the context behind each slide.
- Keep the licence caveat whenever you show the NVIDIA Open Models. Licences differ by model, and some don't allow
  commercial use.
- Keep the Sources page. It lists where every number comes from.

## Don't claim more than the slides do

- **Roadmap dates or unreleased features.** Point to the GitHub releases and issues instead.
- **Endorsement.** Don't present MONAI, the community or the Advisory Board as endorsing a product, a company or your
  own work. A logo on the institutions slide isn't an endorsement either.
- **Licence terms.** Don't restate a model's licence beyond what the slide says. Point to the model card.
- **Clinical results.** Don't present a tutorial or model result as clinically validated.
- **Numbers.** Use the numbers on the slides, with their date. The live site refreshes them every Monday. A
  downloaded PPTX keeps the numbers from the day you exported it.

## Key messages

**MONAI.** An open-source, PyTorch-based framework for medical imaging AI, used in research and in clinical
pipelines.

**MONAI Core.** Medical imaging building blocks for PyTorch: readers that keep spacing and orientation, transforms
that process image and label together, and networks, losses, metrics and Bundles.

**MONAI Label.** A server that adds AI-assisted annotation and active learning to viewers such as 3D Slicer, OHIF and
QuPath.

**MONAI Deploy.** The App SDK turns a trained model into an application that takes DICOM in and returns DICOM out,
and packages it as a MONAI Application Package.

**NVIDIA Open Models.** NV-Segment, NV-Generate and NV-Reason are built on MONAI. Licences differ by model, so check
each model card.

**Community.** Anyone can join one of the eight working groups, and every working-group chair has a seat on the
Advisory Board.

## On the day

- Open the deck and press **P** for presenter view, with the speaker notes, the next slide and a timer.
- Check the date on the numbers slide if you're presenting from a PPTX.
- Point technical questions from the audience to GitHub Discussions or the MONAI Slack.
