/**
 * Module course-sources-w03: Sources: Transforms II, augmentation and patch sampling
 *
 * Copied from the MONAI Core course, week 3 (Transforms II, augmentation and patch sampling), commit 9083afd by tools/import_course.py. Week names carry the `W3_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W3_Sources: Page = () => (
  <SourcesPage
    week={W3_LESSON.week}
    sub="The course ran the code on these pages on MONAI 1.6.1 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'monai/transforms/spatial/dictionary.py, array.py',
          'monai/transforms/intensity/dictionary.py, array.py',
          'monai/transforms/croppad/dictionary.py',
          'monai/transforms/transform.py (Randomizable)',
          'monai/transforms/compose.py (seeding at build)',
          'monai/utils/misc.py (set_determinism)',
          'monai/data/dataset.py (CacheDataset)',
        ],
      },
      { title: 'MONAI docs and tutorials', items: ['docs.monai.io/en/stable/transforms.html', 'Project-MONAI/tutorials: spleen_segmentation_3d.ipynb'] },
      {
        title: 'Data',
        items: ['Antonelli et al., Nat. Commun. 13, 4128 (2022)', 'Simpson et al., arXiv:1902.09063 (2019)'],
      },
      {
        title: 'Papers',
        items: ['Russakovsky et al., IJCV 115, 211 to 252 (2015)', 'Chlap et al., J Med Imaging Radiat Oncol 65, 545 to 563 (2021)'],
      },
      { title: 'Figures and fonts', items: ['lessons/03_augmentation_sampling/figures.py', 'course_utils/viz.py (show_planes)', 'Atkinson Hyperlegible and JetBrains Mono, SIL OFL 1.1'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W3_Sources: `Every fact on these slides has a line here. The course authors checked the MONAI code against the installed 1.6.1 source and ran it in the lesson notebook. Every figure is real output from figures.py with the notebook's seeds.`,
};
// </notes>
