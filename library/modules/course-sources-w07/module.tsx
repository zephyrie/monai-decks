/**
 * Module course-sources-w07: Sources: Inference, post-processing and evaluation
 *
 * Copied from the MONAI Core course, week 7 (Inference, post-processing and evaluation), commit 9083afd by tools/import_course.py. Week names carry the `W7_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W7_Sources: Page = () => (
  <SourcesPage
    week={W7_LESSON.week}
    sub="Numbers come from the MONAI Core course's runs on MONAI 1.6.1 under an 8 GB GPU cap, October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'monai/inferers/utils.py, inferer.py (sliding windows)',
          'monai/data/test_time_augmentation.py',
          'monai/transforms/post/array.py, dictionary.py',
          'monai/transforms/io/dictionary.py (SaveImaged)',
          'monai/metrics/hausdorff_distance.py, surface_*.py',
          'monai/visualize/utils.py (blend_images)',
        ],
      },
      { title: 'Model and data', items: ['Model Zoo spleen_ct_segmentation 0.5.9, Apache-2.0', 'configs/inference.json, train.json', 'Antonelli et al., Nat Commun 2022 (MSD, CC BY-SA 4.0)', 'Kerfoot et al., STACOM 2018 (residual UNet)'] },
      { title: 'Methods', items: ['Isensee et al., Nat Methods 2021 (nnU-Net)', 'Wang et al., Neurocomputing 2019 (TTA)'] },
      {
        title: 'Metrics',
        items: [
          'Huttenlocher et al., IEEE TPAMI 1993 (Hausdorff)',
          'Nikolov et al., J Med Internet Res 2021 (surface Dice)',
          'Taha and Hanbury, BMC Med Imaging 2015',
          'Maier-Hein, Reinke et al., Nat Methods 2024',
        ],
      },
      { title: 'Course', items: ['MONAI Core course (not yet published)', 'inference lesson: code, figures, hippocampus model'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W7_Sources: `Every number on these slides comes from the MONAI Core course's runs on MONAI 1.6.1 under an 8 GB GPU memory cap. The course authors checked the API behaviour against the MONAI source files listed here. The spleen model is the Apache-2.0 Model Zoo bundle trained on the Medical Segmentation Decathlon. The papers cover the dataset, the residual UNet, nnU-Net, test-time augmentation and the segmentation metrics.`,
};
// </notes>
