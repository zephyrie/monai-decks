/**
 * Module course-sources-w02: Sources: Transforms I, preprocessing pipelines
 *
 * Copied from the MONAI Core course, week 2 (Transforms I, preprocessing pipelines), commit 9083afd by tools/import_course.py. Week names carry the `W2_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W2_Sources: Page = () => (
  <SourcesPage
    week={W2_LESSON.week}
    sub="The course ran the code on these pages on MONAI 1.6.1 in October 2026."
    groups={[
      {
        title: 'Data',
        items: ['Antonelli et al., The Medical Segmentation Decathlon, Nat. Commun. 13, 4128 (2022)', 'Simpson et al., arXiv:1902.09063 (2019): Task09 and Task04 details'],
      },
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'monai/transforms/compose.py (Compose, inverse)',
          'monai/transforms/spatial/dictionary.py',
          'monai/utils/deprecate_utils.py (labels warning)',
          'monai/data/utils.py (compute_shape_offset)',
          'monai/transforms/lazy/utils.py, functional.py',
        ],
      },
      {
        title: 'MONAI docs and issues',
        items: ['docs/source/lazy_resampling.rst (tag 1.6.1)', 'github.com/Project-MONAI/MONAI/issues/6850', 'github.com/Project-MONAI/MONAI/issues/9133'],
      },
      {
        title: 'Window and spacing',
        items: ['Project-MONAI/tutorials: spleen_segmentation_3d.ipynb', 'Project-MONAI/model-zoo: spleen_ct_segmentation train.json'],
      },
      { title: 'Other references', items: ['Radiopaedia: Hounsfield unit', 'nibabel: Coordinate systems and affines', 'PyTorch: torch.nn.functional.grid_sample'] },
      { title: 'Figures and fonts', items: ['lessons/02_preprocessing_transforms/figures.py', 'course_utils/viz.py (show_planes)', 'Atkinson Hyperlegible and JetBrains Mono, SIL OFL 1.1'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W2_Sources: `Every fact on these pages has a source here. The course ran the code on MONAI 1.6.1. The window values come from the MONAI tutorial and the Model Zoo bundle, and the lazy-mode behaviour is MONAI issue 6850. The lesson's figures.py rendered the figures from the course data.`,
};
// </notes>
