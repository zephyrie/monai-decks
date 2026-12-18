/**
 * Module course-sources-w00: Sources: PyTorch essentials for MONAI
 *
 * Copied from the MONAI Core course, week 0 (PyTorch essentials for MONAI), commit 9083afd by tools/import_course.py. Week names carry the `W0_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W0_Sources: Page = () => (
  <SourcesPage
    week={W0_LESSON.week}
    sub="The course ran the code on these pages with PyTorch 2.14.1 and MONAI 1.6.1 in October 2026."
    groups={[
      {
        title: 'PyTorch documentation',
        items: [
          'pytorch.org/docs/stable/tensors.html',
          'pytorch.org/docs/stable/notes/autograd.html',
          'pytorch.org/docs/stable/nn.html (Module, CrossEntropyLoss)',
          'pytorch.org/docs/stable/optim.html',
        ],
      },
      {
        title: 'MONAI 1.6.1 source',
        items: ['monai/engines/trainer.py (SupervisedTrainer)', 'monai/networks/nets/unet.py, densenet.py'],
      },
      {
        title: 'Data',
        items: ['MedNIST: from TCIA, the RSNA Bone Age Challenge and NIH Chest X-ray; made available by Dr. Bradley J. Erickson (Mayo Clinic); CC BY-SA 4.0; via Project MONAI'],
      },
      {
        title: 'Course files and figures',
        items: ['docs/datasets.md (MedNIST provenance and known data issues)', 'lessons/00_pytorch_essentials/figures.py'],
      },
      { title: 'Fonts and brand', items: ['Atkinson Hyperlegible and JetBrains Mono: SIL OFL 1.1', 'MONAI logo: Project-MONAI/project-monai.github.io'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W0_Sources: `These are the sources for the PyTorch half of the talk. The course authors checked the PyTorch behaviour in the installed PyTorch 2.14.1. The statement that SupervisedTrainer runs the same five steps comes from monai/engines/trainer.py in MONAI 1.6.1. The course's docs/datasets.md records MedNIST's provenance and known data issues, and its figures.py drew the figures from real output with fixed seeds.`,
};
// </notes>
